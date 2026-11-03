import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageQueueService } from '../../queue/storage/storage-queue.service';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { Prisma } from '../../prisma/generated/client';
import { CacheTtl } from '../../cache/cache.constants';
import { Cacheable, CacheEvict } from '../../cache/cache.decorators';
import { createCacheGeneration } from '../../cache/cache.generation';
import { CreateCoinPackInput, UpdateCoinPackInput } from './coin-pack.input';

const pageCacheKeys = createCacheGeneration('coin-pack:page');

export const CoinPackCacheKeys = {
  byId: (id: string) => `coin-pack:id:${id}`,

  page: (input: PaginationArgs) => pageCacheKeys.key(input.page, input.limit),
  pageGeneration: pageCacheKeys.generationKey,
} as const;

@Injectable()
export class CoinPackService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageQueue: StorageQueueService,
  ) {}

  @CacheEvict(CoinPackCacheKeys.pageGeneration)
  async create(input: CreateCoinPackInput) {
    return this.prisma.coinPack.create({ data: input });
  }

  @Cacheable(CoinPackCacheKeys.page, CacheTtl.OneMinute)
  async findPaginated(input: PaginationArgs) {
    const { page, limit } = input;
    const skip = (page - 1) * limit;
    const where: Prisma.CoinPackWhereInput = { deletedAt: null };

    const [items, totalCount] = await Promise.all([
      this.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ coins: 'asc' }, { createdAt: 'desc' }],
      }),
      this.prisma.coinPack.count({ where }),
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

  private findMany(args: Prisma.CoinPackFindManyArgs = {}) {
    return this.prisma.coinPack.findMany({
      ...args,
      where: { deletedAt: null, ...args.where },
    });
  }

  @Cacheable(CoinPackCacheKeys.byId)
  async findByIdOrThrow(id: string) {
    const coinPack = await this.prisma.coinPack.findUnique({
      where: { id, deletedAt: null },
    });

    if (!coinPack) {
      throw new NotFoundException(`Coin pack with id "${id}" not found`);
    }

    return coinPack;
  }

  @CacheEvict(CoinPackCacheKeys.pageGeneration, (input: UpdateCoinPackInput) =>
    CoinPackCacheKeys.byId(input.id),
  )
  async update(input: UpdateCoinPackInput) {
    const { id, ...data } = input;
    const previousCoinPack = await this.findByIdOrThrow(id);

    const coinPack = await this.prisma.coinPack.update({
      where: { id, deletedAt: null },
      data,
    });

    // Best-effort: drop the previous image once it's been replaced.
    if (data.imgPath && previousCoinPack.imgPath !== data.imgPath) {
      await this.storageQueue.delete(previousCoinPack.imgPath);
    }

    return coinPack;
  }

  @CacheEvict(CoinPackCacheKeys.pageGeneration, CoinPackCacheKeys.byId)
  async delete(id: string) {
    return this.prisma.coinPack.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
