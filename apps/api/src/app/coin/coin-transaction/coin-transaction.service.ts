import { BadRequestException, Injectable } from '@nestjs/common';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { PrismaService } from '../../prisma/prisma.service';
import { CoinTransactionType } from '../../prisma/generated/enums';
import { ProfileService } from '../../user/profile/profile.service';
import { OVERDRAFT_TYPES } from './coin-transaction.constants';
import type {
  CreateNonPaymentCoinTransactionInput,
  CreateCoinTransactionInput,
  CreatePaymentCoinTransactionInput,
} from './coin-transaction.types';

@Injectable()
export class CoinTransactionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly profileService: ProfileService,
  ) {}

  async createDeposit(input: CreatePaymentCoinTransactionInput) {
    if (!Number.isInteger(input.amount) || input.amount <= 0) {
      throw new BadRequestException(
        'Deposit amount must be a positive integer',
      );
    }

    return this.create({ ...input, type: CoinTransactionType.deposit });
  }

  async createRefund(input: CreatePaymentCoinTransactionInput) {
    if (!Number.isInteger(input.amount) || input.amount >= 0) {
      throw new BadRequestException('Refund amount must be a negative integer');
    }

    return this.create({ ...input, type: CoinTransactionType.refund });
  }

  async createAdjustment(input: CreateNonPaymentCoinTransactionInput) {
    if (!Number.isInteger(input.amount) || input.amount === 0) {
      throw new BadRequestException(
        'Adjustment amount must be a non-zero integer',
      );
    }

    return this.create({
      ...input,
      type: CoinTransactionType.adjustment,
      paymentId: null,
    });
  }

  private async create(input: CreateCoinTransactionInput) {
    const { userId, amount, type, paymentId } = input;

    return this.prisma.$transaction(async (tx) => {
      const coinTransaction = await tx.coinTransaction.create({
        data: { userId, amount, type, paymentId },
      });

      await this.profileService.updateBalance(
        userId,
        amount,
        tx,
        OVERDRAFT_TYPES.has(type),
      );

      return coinTransaction;
    });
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
