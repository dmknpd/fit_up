import { BadRequestException, Injectable } from '@nestjs/common';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '../../prisma/generated/client';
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

  async createDeposit(
    input: CreatePaymentCoinTransactionInput,
    tx?: Prisma.TransactionClient,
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
    tx?: Prisma.TransactionClient,
  ) {
    if (!Number.isInteger(input.amount) || input.amount >= 0) {
      throw new BadRequestException('Refund amount must be a negative integer');
    }

    return this.create({ ...input, type: CoinTransactionType.refund }, tx);
  }

  async createAdjustment(
    input: CreateNonPaymentCoinTransactionInput,
    tx?: Prisma.TransactionClient,
  ) {
    if (!Number.isInteger(input.amount) || input.amount === 0) {
      throw new BadRequestException(
        'Adjustment amount must be a non-zero integer',
      );
    }

    return this.create(
      {
        ...input,
        type: CoinTransactionType.adjustment,
        paymentId: null,
      },
      tx,
    );
  }

  private async create(
    input: CreateCoinTransactionInput,
    tx?: Prisma.TransactionClient,
  ) {
    const { userId, amount, type, paymentId } = input;

    const run = async (client: Prisma.TransactionClient) => {
      const coinTransaction = await client.coinTransaction.create({
        data: { userId, amount, type, paymentId },
      });

      await this.profileService.updateBalance(
        userId,
        amount,
        client,
        OVERDRAFT_TYPES.has(type),
      );

      return coinTransaction;
    };

    return tx ? run(tx) : this.prisma.$transaction(run);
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
