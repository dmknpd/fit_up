import { Injectable } from '@nestjs/common';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CoinTransactionService {
  constructor(private readonly prisma: PrismaService) {}

  async findPaginated(userId: string, input: PaginationArgs) {
    const { page, limit } = input;
    const skip = (page - 1) * limit;
    const where = { userId };

    const [items, totalCount] = await Promise.all([
      this.prisma.coinTransaction.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.coinTransaction.count({ where }),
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
