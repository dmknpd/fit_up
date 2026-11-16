import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '../../prisma/generated/client';
import { AuditEntity } from '../../prisma/generated/enums';
import { AuditLogService } from '../../audit/audit-log.service';
import { CacheTtl } from '../../cache/cache.constants';
import { Cacheable, CacheEvict } from '../../cache/cache.decorators';
import { CreateLocationInput, UpdateLocationInput } from './location.input';

export const LocationCacheKeys = {
  list: 'location:list',
} as const;

@Injectable()
export class LocationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogService: AuditLogService,
  ) {}

  @CacheEvict(LocationCacheKeys.list)
  async create(input: CreateLocationInput, adminId: string) {
    return this.prisma.$transaction(async (tx) => {
      const location = await tx.location.create({ data: input });

      await this.auditLogService.logCreate(
        {
          adminId,
          entityType: AuditEntity.location,
          entityId: location.id,
          after: location,
        },
        tx,
      );

      return location;
    });
  }

  @Cacheable(LocationCacheKeys.list, CacheTtl.OneMinute)
  async findAll() {
    return this.findMany({ orderBy: { name: 'asc' } });
  }

  private findMany(args: Prisma.LocationFindManyArgs = {}) {
    return this.prisma.location.findMany({
      ...args,
      where: { deletedAt: null, ...args.where },
    });
  }

  async findByIdOrThrow(id: string, tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma;

    const location = await db.location.findUnique({
      where: { id, deletedAt: null },
    });

    if (!location) {
      throw new NotFoundException(`Location with id "${id}" not found`);
    }

    return location;
  }

  @CacheEvict(LocationCacheKeys.list)
  async update(input: UpdateLocationInput, adminId: string) {
    const { id, ...data } = input;
    const previousLocation = await this.findByIdOrThrow(id);

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.location.update({
        where: { id, deletedAt: null },
        data,
      });

      await this.auditLogService.logUpdate(
        {
          adminId,
          entityType: AuditEntity.location,
          entityId: updated.id,
          before: previousLocation,
          after: updated,
        },
        tx,
      );

      return updated;
    });
  }

  @CacheEvict(LocationCacheKeys.list)
  async delete(id: string, adminId: string) {
    const previousLocation = await this.findByIdOrThrow(id);

    return this.prisma.$transaction(async (tx) => {
      const location = await tx.location.update({
        where: { id },
        data: { deletedAt: new Date() },
      });

      await this.auditLogService.logDelete(
        {
          adminId,
          entityType: AuditEntity.location,
          entityId: id,
          before: previousLocation,
        },
        tx,
      );

      return location;
    });
  }
}
