import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaginationArgs } from '../../common/graphql/pagination.args';
import { CoinPackService } from '../coin/coin-pack/coin-pack.service';
import { CoinTransactionService } from '../coin/coin-transaction/coin-transaction.service';
import { Prisma } from '../prisma/generated/client';
import { PaymentProvider, PaymentStatus } from '../prisma/generated/enums';
import { PrismaService } from '../prisma/prisma.service';
import type {
  CoinPackCheckoutInfo,
  FulfillPaymentParams,
} from './payment.types';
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
        successUrl: `${appUrl}${PAYMENT_RESULT_PATH}?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${appUrl}${PAYMENT_RESULT_PATH}?checkout=cancel`,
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

  async fulfill({
    paymentId,
    providerPaymentId,
  }: FulfillPaymentParams): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const payment = await this.findByIdOrThrow(paymentId, tx);

      if (payment.status !== PaymentStatus.pending) {
        this.logger.warn(
          `Skipping fulfillment of payment "${paymentId}": status is "${payment.status}"`,
        );

        return false;
      }

      const { count } = await tx.payment.updateMany({
        where: { id: paymentId, status: PaymentStatus.pending },
        data: {
          status: PaymentStatus.succeeded,
          paidAt: new Date(),
          providerPaymentId,
        },
      });

      if (count === 0) {
        return false;
      }

      await this.coinTransactionService.createDeposit(
        {
          userId: payment.userId,
          amount: payment.coinPack.coins,
          paymentId,
        },
        tx,
      );

      return true;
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
