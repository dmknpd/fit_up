import { BadRequestException, Injectable } from '@nestjs/common';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '../../prisma/generated/client';
import { CoinTransactionType } from '../../prisma/generated/enums';
import { NotificationQueueService } from '../../queue/notification/notification-queue.service';
import { ProfileService } from '../../user/profile/profile.service';
import { OVERDRAFT_TYPES } from './coin-transaction.constants';
import type {
  CreateAdjustmentInput,
  CreateCoinTransactionInput,
  CreatePaymentCoinTransactionInput,
} from './coin-transaction.types';

@Injectable()
export class CoinTransactionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly profileService: ProfileService,
    private readonly notificationQueue: NotificationQueueService,
  ) {}

  async createDeposit(
    input: CreatePaymentCoinTransactionInput,
    tx: Prisma.TransactionClient,
  ) {
    if (!Number.isInteger(input.amount) || input.amount <= 0) {
      throw new BadRequestException(
        'Deposit amount must be a positive integer',
      );
    }

    return this.create({ ...input, type: CoinTransactionType.deposit }, tx);
  }

  async createRefund(
    input: CreatePaymentCoinTransactionInput,
    tx: Prisma.TransactionClient,
  ) {
    if (!Number.isInteger(input.amount) || input.amount >= 0) {
      throw new BadRequestException('Refund amount must be a negative integer');
    }

    return this.create({ ...input, type: CoinTransactionType.refund }, tx);
  }

  async createAdjustment(input: CreateAdjustmentInput) {
    if (!Number.isInteger(input.amount) || input.amount === 0) {
      throw new BadRequestException(
        'Adjustment amount must be a non-zero integer',
      );
    }

    const adjustment = await this.prisma.$transaction((tx) =>
      this.create(
        {
          ...input,
          type: CoinTransactionType.adjustment,
          paymentId: null,
        },
        tx,
      ),
    );

    // Enqueued only after the commit: a rollback must not notify about coins that never arrived.
    await this.notificationQueue.coinAdjustment({
      userId: adjustment.userId,
      amount: adjustment.amount,
      note: input.note,
    });

    return adjustment;
  }

  private async create(
    input: CreateCoinTransactionInput,
    tx: Prisma.TransactionClient,
  ) {
    const { userId, amount, type, paymentId, note = null } = input;

    const coinTransaction = await tx.coinTransaction.create({
      data: { userId, amount, type, paymentId, note },
    });

    await this.profileService.updateBalance(
      userId,
      amount,
      tx,
      OVERDRAFT_TYPES.has(type),
    );

    return coinTransaction;
  }

  async findPaginated(userId: string, input: PaginationArgs) {
    const { page, limit } = input;
    const skip = (page - 1) * limit;

    const [items, totalCount] = await Promise.all([
      this.prisma.coinTransaction.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.coinTransaction.count({ where: { userId } }),
    ]);

    return {
      items,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    };
  }
}
