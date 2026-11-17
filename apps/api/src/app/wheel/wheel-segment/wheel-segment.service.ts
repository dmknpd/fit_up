import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditLogService } from '../../audit/audit-log.service';
import { CacheTtl } from '../../cache/cache.constants';
import { Cacheable, CacheEvict } from '../../cache/cache.decorators';
import { AuditEntity } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateWheelSegmentInput,
  UpdateWheelSegmentInput,
} from './wheel-segment.input';

export const WheelSegmentCacheKeys = {
  list: 'wheel:segments:list',
} as const;

@Injectable()
export class WheelSegmentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogService: AuditLogService,
  ) {}

  @Cacheable(WheelSegmentCacheKeys.list, CacheTtl.FiveMinutes)
  async findAll() {
    return this.prisma.wheelSegment.findMany({
      where: { deletedAt: null },
      orderBy: { orderIndex: 'asc' },
    });
  }

  async findByIdOrThrow(id: string) {
    const segment = await this.prisma.wheelSegment.findUnique({
      where: { id, deletedAt: null },
    });

    if (!segment) {
      throw new NotFoundException(`WheelSegment with id "${id}" not found`);
    }

    return segment;
  }

  @CacheEvict(WheelSegmentCacheKeys.list)
  async create(input: CreateWheelSegmentInput, adminId: string) {
    const { orderIndex, ...data } = input;

    const orderIndexValue = orderIndex ?? (await this.nextOrderIndex());

    return this.prisma.$transaction(async (tx) => {
      const segment = await tx.wheelSegment.create({
        data: {
          ...data,
          orderIndex: orderIndexValue,
        },
      });

      await this.auditLogService.logCreate(
        {
          adminId,
          entityType: AuditEntity.wheel_segment,
          entityId: segment.id,
          after: segment,
        },
        tx,
      );

      return segment;
    });
  }

  @CacheEvict(WheelSegmentCacheKeys.list)
  async update(input: UpdateWheelSegmentInput, adminId: string) {
    const { id, ...data } = input;
    const previousSegment = await this.findByIdOrThrow(id);

    return this.prisma.$transaction(async (tx) => {
      const segment = await tx.wheelSegment.update({
        where: { id, deletedAt: null },
        data,
      });

      await this.auditLogService.logUpdate(
        {
          adminId,
          entityType: AuditEntity.wheel_segment,
          entityId: segment.id,
          before: previousSegment,
          after: segment,
        },
        tx,
      );

      return segment;
    });
  }

  @CacheEvict(WheelSegmentCacheKeys.list)
  async delete(id: string, adminId: string) {
    const previousSegment = await this.findByIdOrThrow(id);

    return this.prisma.$transaction(async (tx) => {
      const segment = await tx.wheelSegment.update({
        where: { id, deletedAt: null },
        data: { deletedAt: new Date() },
      });

      await this.auditLogService.logDelete(
        {
          adminId,
          entityType: AuditEntity.wheel_segment,
          entityId: id,
          before: previousSegment,
        },
        tx,
      );

      return segment;
    });
  }

  // Soft-deleted segments are out of the partial unique index, so their index can be reused
  private async nextOrderIndex() {
    const { _max } = await this.prisma.wheelSegment.aggregate({
      where: { deletedAt: null },
      _max: { orderIndex: true },
    });

    return (_max.orderIndex ?? -1) + 1;
  }
}
