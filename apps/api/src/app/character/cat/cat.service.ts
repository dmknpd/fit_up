import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageQueueService } from '../../storage/queue/storage-queue.service';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { Prisma } from '../../prisma/generated/client';
import { CacheTtl } from '../../cache/cache.constants';
import { Cacheable, CacheEvict } from '../../cache/cache.decorators';
import { createCacheGeneration } from '../../cache/cache.generation';
import { CreateCatInput, UpdateCatInput } from './cat.input';

const pageCacheKeys = createCacheGeneration('cat:page');

export const CatCacheKeys = {
  byId: (id: string) => `cat:id:${id}`,

  page: (input: PaginationArgs) => pageCacheKeys.key(input.page, input.limit),
  pageGeneration: pageCacheKeys.generationKey,

  options: 'cat:options',
} as const;

@Injectable()
export class CatService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageQueue: StorageQueueService,
  ) {}

  @CacheEvict(CatCacheKeys.pageGeneration, CatCacheKeys.options)
  async create(input: CreateCatInput) {
    return this.prisma.cat.create({ data: input });
  }

  @Cacheable(CatCacheKeys.page, CacheTtl.OneMinute)
  async findPaginated(input: PaginationArgs) {
    const { page, limit } = input;
    const skip = (page - 1) * limit;
    const where: Prisma.CatWhereInput = { deletedAt: null };

    const [items, totalCount] = await Promise.all([
      this.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.cat.count({ where }),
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

  @Cacheable(CatCacheKeys.options, CacheTtl.OneMinute)
  async findOptions() {
    return this.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, imgPath: true },
    });
  }

  private findMany(args: Prisma.CatFindManyArgs = {}) {
    return this.prisma.cat.findMany({
      ...args,
      where: { deletedAt: null, ...args.where },
    });
  }

  @Cacheable(CatCacheKeys.byId)
  async findByIdOrThrow(id: string) {
    const cat = await this.prisma.cat.findUnique({
      where: { id, deletedAt: null },
    });

    if (!cat) {
      throw new NotFoundException(`Cat with id "${id}" not found`);
    }

    return cat;
  }

  @CacheEvict(
    CatCacheKeys.pageGeneration,
    CatCacheKeys.options,
    (input: UpdateCatInput) => CatCacheKeys.byId(input.id),
  )
  async update(input: UpdateCatInput) {
    const { id, ...data } = input;
    const previousCat = await this.findByIdOrThrow(id);

    const cat = await this.prisma.cat.update({
      where: { id, deletedAt: null },
      data,
    });

    // Best-effort: drop the previous image once it's been replaced.
    if (data.imgPath && previousCat.imgPath !== data.imgPath) {
      await this.storageQueue.delete(previousCat.imgPath);
    }

    return cat;
  }

  @CacheEvict(
    CatCacheKeys.pageGeneration,
    CatCacheKeys.options,
    CatCacheKeys.byId,
  )
  async delete(id: string) {
    return this.prisma.cat.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
