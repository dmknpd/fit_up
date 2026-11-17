import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditLogService } from '../audit/audit-log.service';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationArgs } from '../../common/graphql/pagination.args';
import { Prisma } from '../prisma/generated/client';
import { AuditEntity, QuestType } from '../prisma/generated/enums';
import { slugify } from '../../common/utils';
import { CacheTtl } from '../cache/cache.constants';
import { Cacheable, CacheEvict } from '../cache/cache.decorators';
import { createCacheGeneration } from '../cache/cache.generation';
import { CreateQuestInput, UpdateQuestInput } from './quest.input';

const pageCacheKeys = createCacheGeneration('quest:page');

export const QuestCacheKeys = {
  page: (input: PaginationArgs) => pageCacheKeys.key(input.page, input.limit),
  pageGeneration: pageCacheKeys.generationKey,
} as const;

@Injectable()
export class QuestService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogService: AuditLogService,
  ) {}

  @CacheEvict(QuestCacheKeys.pageGeneration)
  async create(input: CreateQuestInput, adminId: string) {
    const slug = slugify(input.title);

    return this.prisma.$transaction(async (tx) => {
      const quest = await tx.quest.create({
        data: { ...input, slug },
      });

      await this.auditLogService.logCreate(
        {
          adminId,
          entityType: AuditEntity.quest,
          entityId: quest.id,
          after: quest,
        },
        tx,
      );

      return quest;
    });
  }

  @Cacheable(QuestCacheKeys.page, CacheTtl.OneMinute)
  async findPaginated(input: PaginationArgs) {
    const { page, limit } = input;
    const skip = (page - 1) * limit;
    const where: Prisma.QuestWhereInput = { deletedAt: null };

    const [items, totalCount] = await Promise.all([
      this.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.quest.count({ where }),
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

  async findPool(params: {
    types: readonly QuestType[];
    excludeIds?: readonly string[];
  }) {
    const where: Prisma.QuestWhereInput = {
      type: { in: [...params.types] },
    };

    if (params.excludeIds?.length) {
      where.id = { notIn: [...params.excludeIds] };
    }

    return this.findMany({ where });
  }

  private findMany(args: Prisma.QuestFindManyArgs = {}) {
    return this.prisma.quest.findMany({
      ...args,
      where: { deletedAt: null, ...args.where },
    });
  }

  async findByIdOrThrow(id: string) {
    const quest = await this.prisma.quest.findUnique({
      where: { id, deletedAt: null },
    });

    if (!quest) {
      throw new NotFoundException(`Quest with id "${id}" not found`);
    }

    return quest;
  }

  async findOneBySlug(slug: string) {
    const found = await this.prisma.quest.findUnique({
      where: { slug, deletedAt: null },
      select: { id: true },
    });

    if (!found) {
      throw new NotFoundException(`Quest with slug "${slug}" not found`);
    }

    return this.findByIdOrThrow(found.id);
  }

  @CacheEvict(QuestCacheKeys.pageGeneration)
  async update(input: UpdateQuestInput, adminId: string) {
    const { id, ...data } = input;
    const previousQuest = await this.findByIdOrThrow(id);

    const slug = slugify(data.title);

    return this.prisma.$transaction(async (tx) => {
      const quest = await tx.quest.update({
        where: { id, deletedAt: null },
        data: { ...data, slug },
      });

      await this.auditLogService.logUpdate(
        {
          adminId,
          entityType: AuditEntity.quest,
          entityId: id,
          before: previousQuest,
          after: quest,
        },
        tx,
      );

      return quest;
    });
  }

  @CacheEvict(QuestCacheKeys.pageGeneration)
  async delete(id: string, adminId: string) {
    const previousQuest = await this.findByIdOrThrow(id);

    return this.prisma.$transaction(async (tx) => {
      const quest = await tx.quest.update({
        where: { id, deletedAt: null },
        data: { deletedAt: new Date() },
      });

      await this.auditLogService.logDelete(
        {
          adminId,
          entityType: AuditEntity.quest,
          entityId: id,
          before: previousQuest,
        },
        tx,
      );

      return quest;
    });
  }
}
