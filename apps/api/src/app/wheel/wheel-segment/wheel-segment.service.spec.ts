import { NotFoundException } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';
import { mockCacheService } from '../../cache/cache.testing';
import {
  registerCacheService,
  resetCacheService,
} from '../../cache/cache.registry';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateWheelSegmentInput,
  UpdateWheelSegmentInput,
} from './wheel-segment.input';
import { WheelSegmentService } from './wheel-segment.service';

describe('WheelSegmentService', () => {
  let service: WheelSegmentService;

  const prisma = mockDeep<PrismaService>();
  const cache = mockCacheService();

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
    registerCacheService(cache);
    service = new WheelSegmentService(prisma);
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
      prisma.wheelSegment.create.mockResolvedValue(segmentRow);

      await expect(service.create(input)).resolves.toEqual(segmentRow);

      expect(prisma.wheelSegment.create).toHaveBeenCalledWith({
        data: { amount: 50, weight: 10, orderIndex: 4 },
      });
    });

    it('starts at zero when the wheel is empty', async () => {
      prisma.wheelSegment.aggregate.mockResolvedValue({
        _max: { orderIndex: null },
      } as never);
      prisma.wheelSegment.create.mockResolvedValue(segmentRow);

      await service.create(input);

      expect(prisma.wheelSegment.create).toHaveBeenCalledWith({
        data: { amount: 50, weight: 10, orderIndex: 0 },
      });
    });

    it('uses the given position and skips the lookup', async () => {
      prisma.wheelSegment.create.mockResolvedValue(segmentRow);

      await service.create({ ...input, orderIndex: 2 });

      expect(prisma.wheelSegment.create).toHaveBeenCalledWith({
        data: { amount: 50, weight: 10, orderIndex: 2 },
      });
      expect(prisma.wheelSegment.aggregate).not.toHaveBeenCalled();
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
      prisma.wheelSegment.update.mockResolvedValue(segmentRow);

      await expect(service.update(input)).resolves.toEqual(segmentRow);

      expect(prisma.wheelSegment.update).toHaveBeenCalledWith({
        where: { id: segmentRow.id, deletedAt: null },
        data: { amount: 100, weight: 5, orderIndex: 1 },
      });
    });

    it('throws NotFoundException when the segment does not exist', async () => {
      prisma.wheelSegment.findUnique.mockResolvedValue(null);

      await expect(service.update(input)).rejects.toBeInstanceOf(
        NotFoundException,
      );

      expect(prisma.wheelSegment.update).not.toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('soft deletes the segment', async () => {
      prisma.wheelSegment.findUnique.mockResolvedValue(segmentRow);
      prisma.wheelSegment.update.mockResolvedValue({
        ...segmentRow,
        deletedAt: new Date('2026-11-10T11:00:00Z'),
      });

      await service.delete(segmentRow.id);

      expect(prisma.wheelSegment.update).toHaveBeenCalledWith({
        where: { id: segmentRow.id, deletedAt: null },
        data: { deletedAt: expect.any(Date) },
      });
    });

    it('throws NotFoundException when the segment does not exist', async () => {
      prisma.wheelSegment.findUnique.mockResolvedValue(null);

      await expect(service.delete(segmentRow.id)).rejects.toBeInstanceOf(
        NotFoundException,
      );

      expect(prisma.wheelSegment.update).not.toHaveBeenCalled();
    });
  });
});
