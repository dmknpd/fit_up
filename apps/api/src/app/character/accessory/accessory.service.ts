import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageQueueService } from '../../queue/storage/storage-queue.service';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { Prisma } from '../../prisma/generated/client';
import { CacheTtl } from '../../cache/cache.constants';
import { Cacheable, CacheEvict } from '../../cache/cache.decorators';
import { createCacheGeneration } from '../../cache/cache.generation';
import { CreateAccessoryInput, UpdateAccessoryInput } from './accessory.input';

const pageCacheKeys = createCacheGeneration('accessory:page');

export const AccessoryCacheKeys = {
  byId: (id: string) => `accessory:id:${id}`,

  page: (input: PaginationArgs) => pageCacheKeys.key(input.page, input.limit),
  pageGeneration: pageCacheKeys.generationKey,

  options: 'accessory:options',
} as const;

@Injectable()
export class AccessoryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageQueue: StorageQueueService,
  ) {}

  @CacheEvict(AccessoryCacheKeys.pageGeneration, AccessoryCacheKeys.options)
  async create(input: CreateAccessoryInput) {
    return this.prisma.accessory.create({ data: input });
  }

  @Cacheable(AccessoryCacheKeys.page, CacheTtl.OneMinute)
  async findPaginated(input: PaginationArgs) {
    const { page, limit } = input;
    const skip = (page - 1) * limit;
    const where: Prisma.AccessoryWhereInput = { deletedAt: null };

    const [items, totalCount] = await Promise.all([
      this.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.accessory.count({ where }),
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

  @Cacheable(AccessoryCacheKeys.options, CacheTtl.OneMinute)
  async findOptions() {
    return this.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, imgPath: true },
    });
  }

  private findMany(args: Prisma.AccessoryFindManyArgs = {}) {
    return this.prisma.accessory.findMany({
      ...args,
      where: { deletedAt: null, ...args.where },
    });
  }

  @Cacheable(AccessoryCacheKeys.byId)
  async findByIdOrThrow(id: string) {
    const accessory = await this.prisma.accessory.findUnique({
      where: { id, deletedAt: null },
    });

    if (!accessory) {
      throw new NotFoundException(`Accessory with id "${id}" not found`);
    }

    return accessory;
  }

  @CacheEvict(
    AccessoryCacheKeys.pageGeneration,
    AccessoryCacheKeys.options,
    (input: UpdateAccessoryInput) => AccessoryCacheKeys.byId(input.id),
  )
  async update(input: UpdateAccessoryInput) {
    const { id, ...data } = input;
    const previousAccessory = await this.findByIdOrThrow(id);

    const accessory = await this.prisma.accessory.update({
      where: { id, deletedAt: null },
      data,
    });

    // Best-effort: drop the previous image once it's been replaced.
    if (data.imgPath && previousAccessory.imgPath !== data.imgPath) {
      await this.storageQueue.delete(previousAccessory.imgPath);
    }

    return accessory;
  }

  @CacheEvict(
    AccessoryCacheKeys.pageGeneration,
    AccessoryCacheKeys.options,
    AccessoryCacheKeys.byId,
  )
  async delete(id: string) {
    return this.prisma.accessory.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
