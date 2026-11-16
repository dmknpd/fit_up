import { NotFoundException } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';
import { AuditLogService } from '../../audit/audit-log.service';
import { mockCacheService } from '../../cache/cache.testing';
import {
  registerCacheService,
  resetCacheService,
} from '../../cache/cache.registry';
import type { Prisma } from '../../prisma/generated/client';
import { AuditEntity } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateWheelSegmentInput,
  UpdateWheelSegmentInput,
} from './wheel-segment.input';
import { WheelSegmentService } from './wheel-segment.service';

describe('WheelSegmentService', () => {
  let service: WheelSegmentService;

  const prisma = mockDeep<PrismaService>();
  const tx = mockDeep<Prisma.TransactionClient>();
  const auditLogService = mockDeep<AuditLogService>();
  const cache = mockCacheService();

  const adminId = 'admin-1';

  const segmentRow = {
    id: 'b7e1a2f0-6a63-4c53-9a0e-0d1f2f3c4d5e',
    amount: 50,
    weight: 10,
    orderIndex: 0,
    createdAt: new Date('2026-11-10T10:00:00Z'),
    updatedAt: new Date('2026-11-10T10:00:00Z'),
    deletedAt: null,
  };

  beforeEach(() => {
    mockReset(prisma);
    mockReset(tx);
    mockReset(auditLogService);
    registerCacheService(cache);

    prisma.$transaction.mockImplementation((fn) =>
      (fn as (client: Prisma.TransactionClient) => Promise<unknown>)(tx),
    );

    service = new WheelSegmentService(prisma, auditLogService);
  });

  afterEach(() => {
    resetCacheService();
    vi.useRealTimers();
  });

  describe('findAll', () => {
    it('returns active segments ordered by position', async () => {
      prisma.wheelSegment.findMany.mockResolvedValue([segmentRow]);

      await expect(service.findAll()).resolves.toEqual([segmentRow]);

      expect(prisma.wheelSegment.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        orderBy: { orderIndex: 'asc' },
      });
    });
  });

  describe('findByIdOrThrow', () => {
    it('returns the segment with the given id', async () => {
      prisma.wheelSegment.findUnique.mockResolvedValue(segmentRow);

      await expect(service.findByIdOrThrow(segmentRow.id)).resolves.toEqual(
        segmentRow,
      );

      expect(prisma.wheelSegment.findUnique).toHaveBeenCalledWith({
        where: { id: segmentRow.id, deletedAt: null },
      });
    });

    it('throws NotFoundException when the segment does not exist', async () => {
      prisma.wheelSegment.findUnique.mockResolvedValue(null);

      await expect(
        service.findByIdOrThrow(segmentRow.id),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('create', () => {
    const input: CreateWheelSegmentInput = { amount: 50, weight: 10 };

    it('appends the segment to the end of the wheel when no position is given', async () => {
      prisma.wheelSegment.aggregate.mockResolvedValue({
        _max: { orderIndex: 3 },
      } as never);
      tx.wheelSegment.create.mockResolvedValue(segmentRow);

      await expect(service.create(input, adminId)).resolves.toEqual(segmentRow);

      expect(tx.wheelSegment.create).toHaveBeenCalledWith({
        data: { amount: 50, weight: 10, orderIndex: 4 },
      });
    });

    it('starts at zero when the wheel is empty', async () => {
      prisma.wheelSegment.aggregate.mockResolvedValue({
        _max: { orderIndex: null },
      } as never);
      tx.wheelSegment.create.mockResolvedValue(segmentRow);

      await service.create(input, adminId);

      expect(tx.wheelSegment.create).toHaveBeenCalledWith({
        data: { amount: 50, weight: 10, orderIndex: 0 },
      });
    });

    it('uses the given position and skips the lookup', async () => {
      tx.wheelSegment.create.mockResolvedValue(segmentRow);

      await service.create({ ...input, orderIndex: 2 }, adminId);

      expect(tx.wheelSegment.create).toHaveBeenCalledWith({
        data: { amount: 50, weight: 10, orderIndex: 2 },
      });
      expect(prisma.wheelSegment.aggregate).not.toHaveBeenCalled();
    });

    it('audits the created segment in the same transaction', async () => {
      prisma.wheelSegment.aggregate.mockResolvedValue({
        _max: { orderIndex: null },
      } as never);
      tx.wheelSegment.create.mockResolvedValue(segmentRow);

      await service.create(input, adminId);

      expect(auditLogService.logCreate).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.wheel_segment,
          entityId: segmentRow.id,
          after: segmentRow,
        },
        tx,
      );
    });

    it('propagates database errors without auditing', async () => {
      const dbError = new Error('database is down');
      prisma.wheelSegment.aggregate.mockResolvedValue({
        _max: { orderIndex: null },
      } as never);
      tx.wheelSegment.create.mockRejectedValue(dbError);

      await expect(service.create(input, adminId)).rejects.toBe(dbError);

      expect(auditLogService.logCreate).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    const input: UpdateWheelSegmentInput = {
      id: segmentRow.id,
      amount: 100,
      weight: 5,
      orderIndex: 1,
    };

    it('updates every editable field', async () => {
      prisma.wheelSegment.findUnique.mockResolvedValue(segmentRow);
      tx.wheelSegment.update.mockResolvedValue(segmentRow);

      await expect(service.update(input, adminId)).resolves.toEqual(segmentRow);

      expect(tx.wheelSegment.update).toHaveBeenCalledWith({
        where: { id: segmentRow.id, deletedAt: null },
        data: { amount: 100, weight: 5, orderIndex: 1 },
      });
    });

    it('audits the update with before and after states', async () => {
      const updatedRow = {
        ...segmentRow,
        amount: 100,
        weight: 5,
        orderIndex: 1,
      };
      prisma.wheelSegment.findUnique.mockResolvedValue(segmentRow);
      tx.wheelSegment.update.mockResolvedValue(updatedRow);

      await service.update(input, adminId);

      expect(auditLogService.logUpdate).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.wheel_segment,
          entityId: segmentRow.id,
          before: segmentRow,
          after: updatedRow,
        },
        tx,
      );
    });

    it('throws NotFoundException when the segment does not exist', async () => {
      prisma.wheelSegment.findUnique.mockResolvedValue(null);

      await expect(service.update(input, adminId)).rejects.toBeInstanceOf(
        NotFoundException,
      );

      expect(tx.wheelSegment.update).not.toHaveBeenCalled();
      expect(auditLogService.logUpdate).not.toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('soft deletes the segment', async () => {
      const deletedRow = {
        ...segmentRow,
        deletedAt: new Date('2026-11-10T11:00:00Z'),
      };
      prisma.wheelSegment.findUnique.mockResolvedValue(segmentRow);
      tx.wheelSegment.update.mockResolvedValue(deletedRow);

      await service.delete(segmentRow.id, adminId);

      expect(tx.wheelSegment.update).toHaveBeenCalledWith({
        where: { id: segmentRow.id, deletedAt: null },
        data: { deletedAt: expect.any(Date) },
      });
    });

    it('audits the deletion with the previous state', async () => {
      prisma.wheelSegment.findUnique.mockResolvedValue(segmentRow);
      tx.wheelSegment.update.mockResolvedValue({
        ...segmentRow,
        deletedAt: new Date('2026-11-10T11:00:00Z'),
      });

      await service.delete(segmentRow.id, adminId);

      expect(auditLogService.logDelete).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.wheel_segment,
          entityId: segmentRow.id,
          before: segmentRow,
        },
        tx,
      );
    });

    it('throws NotFoundException when the segment does not exist', async () => {
      prisma.wheelSegment.findUnique.mockResolvedValue(null);

      await expect(
        service.delete(segmentRow.id, adminId),
      ).rejects.toBeInstanceOf(NotFoundException);

      expect(tx.wheelSegment.update).not.toHaveBeenCalled();
      expect(auditLogService.logDelete).not.toHaveBeenCalled();
    });
  });
});
