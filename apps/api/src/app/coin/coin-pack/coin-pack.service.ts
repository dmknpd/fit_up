import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { AlreadyExistException } from '../../../common/exception/already-exist.exception';
import { StorageQueueService } from '../../queue/storage/storage-queue.service';
import { StripeService } from '../../stripe/stripe.service';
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
  private readonly logger = new Logger(CoinPackService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storageQueue: StorageQueueService,
    private readonly stripeService: StripeService,
  ) {}

  @CacheEvict(CoinPackCacheKeys.pageGeneration)
  async create(input: CreateCoinPackInput) {
    const existing = await this.prisma.coinPack.findFirst({
      where: { name: input.name, deletedAt: null },
      select: { id: true },
    });

    if (existing) {
      throw new AlreadyExistException('name');
    }

    const id = randomUUID();
    const stripeIds = await this.stripeService.createProductAndPriceForCoinPack(
      {
        id,
        ...input,
      },
    );

    try {
      return await this.prisma.coinPack.create({
        data: { id, ...input, ...stripeIds },
      });
    } catch (error) {
      await this.stripeService
        .deactivateProductAndPrice(
          stripeIds.stripeProductId,
          stripeIds.stripePriceId,
        )
        .catch((deactivateError) => {
          this.logger.error(
            `Failed to deactivate Stripe objects of coin pack "${id}": ${deactivateError instanceof Error ? deactivateError.message : String(deactivateError)}`,
          );
        });

      throw error;
    }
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
