import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditLogService } from '../../audit/audit-log.service';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageQueueService } from '../../queue/storage/storage-queue.service';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { Prisma } from '../../prisma/generated/client';
import { AuditEntity } from '../../prisma/generated/enums';
import { CacheTtl } from '../../cache/cache.constants';
import { Cacheable, CacheEvict } from '../../cache/cache.decorators';
import { createCacheGeneration } from '../../cache/cache.generation';
import { CreateAccessoryInput, UpdateAccessoryInput } from './accessory.input';

const pageCacheKeys = createCacheGeneration('accessory:page');

export const AccessoryCacheKeys = {
  page: (input: PaginationArgs) => pageCacheKeys.key(input.page, input.limit),
  pageGeneration: pageCacheKeys.generationKey,
} as const;

@Injectable()
export class AccessoryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageQueue: StorageQueueService,
    private readonly auditLogService: AuditLogService,
  ) {}

  @CacheEvict(AccessoryCacheKeys.pageGeneration)
  async create(input: CreateAccessoryInput, adminId: string) {
    return this.prisma.$transaction(async (tx) => {
      const accessory = await tx.accessory.create({ data: input });

      await this.auditLogService.logCreate(
        {
          adminId,
          entityType: AuditEntity.accessory,
          entityId: accessory.id,
          after: accessory,
        },
        tx,
      );

      return accessory;
    });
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

  private findMany(args: Prisma.AccessoryFindManyArgs = {}) {
    return this.prisma.accessory.findMany({
      ...args,
      where: { deletedAt: null, ...args.where },
    });
  }

  async findByIdOrThrow(id: string, tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma;

    const accessory = await db.accessory.findUnique({
      where: { id, deletedAt: null },
    });

    if (!accessory) {
      throw new NotFoundException(`Accessory with id "${id}" not found`);
    }

    return accessory;
  }

  @CacheEvict(AccessoryCacheKeys.pageGeneration)
  async update(input: UpdateAccessoryInput, adminId: string) {
    const { id, ...data } = input;
    const previousAccessory = await this.findByIdOrThrow(id);

    const accessory = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.accessory.update({
        where: { id, deletedAt: null },
        data,
      });

      await this.auditLogService.logUpdate(
        {
          adminId,
          entityType: AuditEntity.accessory,
          entityId: updated.id,
          before: previousAccessory,
          after: updated,
        },
        tx,
      );

      return updated;
    });

    // Best-effort: drop the previous image once it's been replaced.
    if (data.imgPath && previousAccessory.imgPath !== data.imgPath) {
      await this.storageQueue.delete(previousAccessory.imgPath);
    }

    return accessory;
  }

  @CacheEvict(AccessoryCacheKeys.pageGeneration)
  async delete(id: string, adminId: string) {
    const previousAccessory = await this.findByIdOrThrow(id);

    return this.prisma.$transaction(async (tx) => {
      const accessory = await tx.accessory.update({
        where: { id },
        data: { deletedAt: new Date() },
      });

      await this.auditLogService.logDelete(
        {
          adminId,
          entityType: AuditEntity.accessory,
          entityId: id,
          before: previousAccessory,
        },
        tx,
      );

      return accessory;
    });
  }
}
