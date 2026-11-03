import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaginationArgs } from '../../common/graphql/pagination.args';
import { CoinPackService } from '../coin/coin-pack/coin-pack.service';
import { CoinTransactionService } from '../coin/coin-transaction/coin-transaction.service';
import { Prisma } from '../prisma/generated/client';
import {
  Currency,
  PaymentProvider,
  PaymentStatus,
} from '../prisma/generated/enums';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationQueueService } from '../queue/notification/notification-queue.service';
import type {
  CheckoutFailureOutcome,
  CheckoutWebhookEvent,
  CoinPackCheckoutInfo,
  FulfillCheckoutParams,
  PaymentWebhookEvent,
  RefundWebhookEvent,
} from './payment.types';
import { toMinorUnits } from './payment.utils';
import { StripeService } from './stripe/stripe.service';

const PAYMENT_RESULT_PATH = '/payment/result';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    private readonly coinTransactionService: CoinTransactionService,
    private readonly coinPackService: CoinPackService,
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly stripeService: StripeService,
    private readonly notificationQueue: NotificationQueueService,
  ) {}

  async createStripeCoinPackPayment(
    userId: string,
    coinPackId: string,
  ): Promise<CoinPackCheckoutInfo> {
    const coinPack = await this.coinPackService.findByIdOrThrow(coinPackId);
    const appUrl = this.configService.getOrThrow<string>('APP_URL');

    const payment = await this.prisma.payment.create({
      data: {
        userId,
        coinPackId: coinPack.id,
        provider: PaymentProvider.stripe,
      },
    });

    try {
      const checkout = await this.stripeService.createCoinPackCheckout({
        paymentId: payment.id,
        coinPackId: coinPack.id,
        name: coinPack.name,
        coins: coinPack.coins,
        price: coinPack.price,
        currency: coinPack.currency,
        successUrl: `${appUrl}${PAYMENT_RESULT_PATH}?checkout=success&payment_id=${payment.id}&session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${appUrl}${PAYMENT_RESULT_PATH}?checkout=cancel&payment_id=${payment.id}`,
      });

      return { paymentId: payment.id, checkoutUrl: checkout.checkoutUrl };
    } catch (error) {
      await this.prisma.payment
        .update({
          where: { id: payment.id },
          data: { status: PaymentStatus.failed },
        })
        // Never mask the original failure.
        .catch((markError) =>
          this.logger.error(
            `Could not mark payment "${payment.id}" as failed: ${markError instanceof Error ? markError.message : String(markError)}`,
          ),
        );

      throw error;
    }
  }

  async handleWebhookEvent(event: PaymentWebhookEvent): Promise<boolean> {
    switch (event.kind) {
      case 'checkout':
        return this.handleCheckout(event);
      case 'refund':
        return this.handleRefund(event);
    }
  }

  private async handleCheckout(event: CheckoutWebhookEvent): Promise<boolean> {
    if (event.outcome === 'succeeded') {
      return this.fulfillCheckout({
        paymentId: event.paymentId,
        providerPaymentId: event.providerPaymentId,
        amountTotal: event.amountTotal,
        currency: event.currency,
      });
    }

    return this.closeCheckout(event.paymentId, event.outcome);
  }

  private async handleRefund({
    providerPaymentId,
  }: RefundWebhookEvent): Promise<boolean> {
    const refund = await this.prisma.$transaction(async (tx) => {
      const payment = await tx.payment.findUnique({
        where: {
          provider_providerPaymentId: {
            provider: PaymentProvider.stripe,
            providerPaymentId,
          },
        },
        include: { coinPack: true },
      });

      if (!payment) {
        this.logger.warn(
          `Skipping refund of provider payment "${providerPaymentId}": no matching payment`,
        );

        return null;
      }

      if (payment.status !== PaymentStatus.succeeded) {
        this.logger.warn(
          `Skipping refund of payment "${payment.id}": status is "${payment.status}"`,
        );

        return null;
      }

      const { count } = await tx.payment.updateMany({
        where: { id: payment.id, status: PaymentStatus.succeeded },
        data: { status: PaymentStatus.refunded },
      });

      if (count === 0) {
        return null;
      }

      await this.coinTransactionService.createRefund(
        {
          userId: payment.userId,
          amount: -payment.coinPack.coins,
          paymentId: payment.id,
        },
        tx,
      );

      return {
        paymentId: payment.id,
        userId: payment.userId,
        coins: payment.coinPack.coins,
        packName: payment.coinPack.name,
      };
    });

    if (!refund) {
      return false;
    }

    this.logger.log(
      `Refunded payment "${refund.paymentId}" and revoked its coins`,
    );

    // Enqueued only after the commit: a rollback must not notify about coins that never left.
    await this.notificationQueue.coinRefund({
      userId: refund.userId,
      coins: refund.coins,
      packName: refund.packName,
    });

    return true;
  }

  async fulfillCheckout({
    paymentId,
    providerPaymentId,
    amountTotal,
    currency,
  }: FulfillCheckoutParams): Promise<boolean> {
    const deposit = await this.prisma.$transaction(async (tx) => {
      const payment = await this.findByIdOrThrow(paymentId, tx);

      if (payment.status !== PaymentStatus.pending) {
        this.logger.warn(
          `Skipping checkout fulfillment for payment "${paymentId}": status is "${payment.status}"`,
        );

        return null;
      }

      if (!this.matchesCheckout(payment.coinPack, amountTotal, currency)) {
        this.logger.error(
          `Refusing to fulfill checkout for payment "${paymentId}": provider charged ${amountTotal} ${currency}, expected ${toMinorUnits(payment.coinPack.price)} ${payment.coinPack.currency}`,
        );

        return null;
      }

      const { count } = await tx.payment.updateMany({
        where: { id: paymentId, status: PaymentStatus.pending },
        data: {
          status: PaymentStatus.succeeded,
          paidAt: new Date(),
          ...(providerPaymentId ? { providerPaymentId } : {}),
        },
      });

      if (count === 0) {
        return null;
      }

      await this.coinTransactionService.createDeposit(
        {
          userId: payment.userId,
          amount: payment.coinPack.coins,
          paymentId,
        },
        tx,
      );

      return {
        userId: payment.userId,
        coins: payment.coinPack.coins,
        packName: payment.coinPack.name,
      };
    });

    if (!deposit) {
      return false;
    }

    this.logger.log(
      `Fulfilled checkout for payment "${paymentId}" and credited ${deposit.coins} coins`,
    );

    // Enqueued only after the commit: a rollback must not notify about coins that never arrived.
    await this.notificationQueue.coinDeposit(deposit);

    return true;
  }

  private matchesCheckout(
    coinPack: { price: number; currency: Currency },
    amountTotal?: number | null,
    currency?: string | null,
  ): boolean {
    if (amountTotal != null && amountTotal !== toMinorUnits(coinPack.price)) {
      return false;
    }

    if (currency != null && currency.toUpperCase() !== coinPack.currency) {
      return false;
    }

    return true;
  }

  private async closeCheckout(
    paymentId: string,
    outcome: CheckoutFailureOutcome,
  ): Promise<boolean> {
    const { count } = await this.prisma.payment.updateMany({
      where: { id: paymentId, status: PaymentStatus.pending },
      data: { status: outcome },
    });

    if (count === 0) {
      this.logger.warn(
        `Skipping "${outcome}" of payment "${paymentId}": no pending payment found`,
      );

      return false;
    }

    this.logger.log(
      `Closed checkout for payment "${paymentId}" as "${outcome}"`,
    );

    return true;
  }

  async findByIdOrThrow(id: string, tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma;

    const payment = await db.payment.findUnique({
      where: { id },
      include: { coinPack: true },
    });

    if (!payment) {
      throw new NotFoundException(`Payment with id "${id}" not found`);
    }

    return payment;
  }

  async findByIdForUser(userId: string, id: string) {
    return this.prisma.payment.findFirst({
      where: { id, userId },
      include: { coinPack: true },
    });
  }

  async findPaginated(userId: string, input: PaginationArgs) {
    const { page, limit } = input;
    const skip = (page - 1) * limit;

    const [items, totalCount] = await Promise.all([
      this.prisma.payment.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { coinPack: true },
      }),
      this.prisma.payment.count({ where: { userId } }),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return {
      items,
      pagination: { page, limit, totalCount, totalPages },
    };
  }
}
