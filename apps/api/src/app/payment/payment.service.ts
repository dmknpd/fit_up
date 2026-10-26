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
  CheckoutSessionResult,
  CoinPackCheckoutInfo,
  FulfillPaymentParams,
  NonSucceededCheckoutOutcome,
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

      await this.prisma.payment.update({
        where: { id: payment.id },
        data: {
          providerPaymentId: checkout.providerPaymentId,
          checkoutUrl: checkout.checkoutUrl,
        },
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

  async handleCheckoutSession(result: CheckoutSessionResult): Promise<boolean> {
    switch (result.outcome) {
      case 'succeeded':
        return this.fulfill({
          paymentId: result.paymentId,
          providerPaymentId: result.providerPaymentId,
          amountTotal: result.amountTotal,
          currency: result.currency,
        });
      case 'failed':
      case 'expired':
        return this.markNotSucceeded(result.paymentId, result.outcome);
    }
  }

  async fulfill({
    paymentId,
    providerPaymentId,
    amountTotal,
    currency,
  }: FulfillPaymentParams): Promise<boolean> {
    const deposit = await this.prisma.$transaction(async (tx) => {
      const payment = await this.findByIdOrThrow(paymentId, tx);

      if (payment.status !== PaymentStatus.pending) {
        this.logger.warn(
          `Skipping fulfillment of payment "${paymentId}": status is "${payment.status}"`,
        );

        return null;
      }

      if (!this.matchesCheckout(payment.coinPack, amountTotal, currency)) {
        this.logger.error(
          `Refusing to fulfill payment "${paymentId}": provider charged ${amountTotal} ${currency}, expected ${toMinorUnits(payment.coinPack.price)} ${payment.coinPack.currency}`,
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

  private async markNotSucceeded(
    paymentId: string,
    outcome: NonSucceededCheckoutOutcome,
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
