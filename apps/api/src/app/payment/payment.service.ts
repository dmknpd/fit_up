import { Injectable } from '@nestjs/common';
import { PaginationArgs } from '../../common/graphql/pagination.args';
import { CoinTransactionService } from '../coin/coin-transaction/coin-transaction.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PaymentService {
  constructor(
    protected readonly coinTransactionService: CoinTransactionService,
    private readonly prisma: PrismaService,
  ) {}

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
