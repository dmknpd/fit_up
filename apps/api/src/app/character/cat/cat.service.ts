import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { AuditLogService } from '../../audit/audit-log.service';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageQueueService } from '../../queue/storage/storage-queue.service';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { Prisma } from '../../prisma/generated/client';
import { AuditEntity } from '../../prisma/generated/enums';
import { CacheTtl } from '../../cache/cache.constants';
import { Cacheable, CacheEvict } from '../../cache/cache.decorators';
import { createCacheGeneration } from '../../cache/cache.generation';
import { CreateCatInput, UpdateCatInput } from './cat.input';

const pageCacheKeys = createCacheGeneration('cat:page');

export const CatCacheKeys = {
  page: (input: PaginationArgs) => pageCacheKeys.key(input.page, input.limit),
  pageGeneration: pageCacheKeys.generationKey,
} as const;

@Injectable()
export class CatService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageQueue: StorageQueueService,
    private readonly auditLogService: AuditLogService,
  ) {}

  @CacheEvict(CatCacheKeys.pageGeneration)
  async create(input: CreateCatInput, adminId: string) {
    return this.prisma.$transaction(async (tx) => {
      const cat = await tx.cat.create({ data: input });

      await this.auditLogService.logCreate(
        {
          adminId,
          entityType: AuditEntity.cat,
          entityId: cat.id,
          after: cat,
        },
        tx,
      );

      return cat;
    });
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

  private findMany(args: Prisma.CatFindManyArgs = {}) {
    return this.prisma.cat.findMany({
      ...args,
      where: { deletedAt: null, ...args.where },
    });
  }

  async findByIdOrThrow(id: string, tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma;

    const cat = await db.cat.findUnique({
      where: { id, deletedAt: null },
    });

    if (!cat) {
      throw new NotFoundException(`Cat with id "${id}" not found`);
    }

    return cat;
  }

  async findDefaultOrThrow(tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma;
    const cat = await db.cat.findFirst({
      where: { isDefault: true, deletedAt: null },
    });

    if (!cat) {
      throw new InternalServerErrorException('Default cat is not configured');
    }

    return cat;
  }

  @CacheEvict(CatCacheKeys.pageGeneration)
  async setDefault(id: string) {
    await this.findByIdOrThrow(id);

    return this.prisma.$transaction(async (tx) => {
      await tx.cat.updateMany({
        where: { isDefault: true, id: { not: id } },
        data: { isDefault: false },
      });

      return tx.cat.update({
        where: { id },
        data: { isDefault: true },
      });
    });
  }

  @CacheEvict(CatCacheKeys.pageGeneration)
  async update(input: UpdateCatInput, adminId: string) {
    const { id, ...data } = input;
    const previousCat = await this.findByIdOrThrow(id);

    const cat = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.cat.update({
        where: { id, deletedAt: null },
        data,
      });

      await this.auditLogService.logUpdate(
        {
          adminId,
          entityType: AuditEntity.cat,
          entityId: updated.id,
          before: previousCat,
          after: updated,
        },
        tx,
      );

      return updated;
    });

    // Best-effort: drop the previous image once it's been replaced.
    if (data.imgPath && previousCat.imgPath !== data.imgPath) {
      await this.storageQueue.delete(previousCat.imgPath);
    }

    return cat;
  }

  @CacheEvict(CatCacheKeys.pageGeneration)
  async delete(id: string, adminId: string) {
    const previousCat = await this.findByIdOrThrow(id);

    if (previousCat.isDefault) {
      throw new ConflictException(
        'Cannot delete the default cat, assign another default first',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const cat = await tx.cat.update({
        where: { id },
        data: { deletedAt: new Date() },
      });

      await this.auditLogService.logDelete(
        {
          adminId,
          entityType: AuditEntity.cat,
          entityId: id,
          before: previousCat,
        },
        tx,
      );

      return cat;
    });
  }
}
