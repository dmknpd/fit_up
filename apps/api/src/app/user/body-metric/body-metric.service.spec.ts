import { NotFoundException } from '@nestjs/common';
import { endOfDay, startOfDay } from 'date-fns';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PrismaService } from '../../prisma/prisma.service';
import { ProfileService } from '../profile/profile.service';
import { Sex } from '../../prisma/generated/enums';
import { CreateBodyMetricInput, BodyMetricFilter } from './body-metric.input';
import { BodyMetricService } from './body-metric.service';
import { Prisma } from '../../prisma/generated/client';

describe('BodyMetricService', () => {
  let service: BodyMetricService;

  const prismaMock = {
    userBodyMetric: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  };

  const profileMock = {
    findByIdOrThrow: vi.fn(),
  };

  const decimal = (value: number) => new Prisma.Decimal(value);

  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    service = new BodyMetricService(
      prismaMock as unknown as PrismaService,
      profileMock as unknown as ProfileService,
    );
  });

  describe('upsert', () => {
    const input: CreateBodyMetricInput = { weightKg: 75.5 };
    const createdAt = new Date('2025-01-15T10:00:00Z');

    it('creates a new metric when no metric exists for that day', async () => {
      vi.setSystemTime(createdAt);
      prismaMock.userBodyMetric.findFirst.mockResolvedValue(null);
      prismaMock.userBodyMetric.create.mockResolvedValue({
        id: 'm-1',
        userId: 'u-1',
        weightKg: decimal(75.5),
        createdAt,
      });

      await expect(service.upsert('u-1', input)).resolves.toEqual({
        id: 'm-1',
        userId: 'u-1',
        weightKg: decimal(75.5),
        createdAt,
      });

      expect(prismaMock.userBodyMetric.findFirst).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          createdAt: { gte: startOfDay(createdAt), lte: endOfDay(createdAt) },
        },
      });
      expect(prismaMock.userBodyMetric.create).toHaveBeenCalledWith({
        data: { userId: 'u-1', weightKg: 75.5, createdAt },
      });
    });

    it('uses the provided createdAt for the day window and the stored date', async () => {
      const providedAt = new Date('2024-12-31T23:30:00Z');
      prismaMock.userBodyMetric.findFirst.mockResolvedValue(null);
      prismaMock.userBodyMetric.create.mockResolvedValue({
        id: 'm-1',
        userId: 'u-1',
        weightKg: decimal(75.5),
        createdAt: providedAt,
      });

      await expect(
        service.upsert('u-1', { ...input, createdAt: providedAt }),
      ).resolves.toEqual({
        id: 'm-1',
        userId: 'u-1',
        weightKg: decimal(75.5),
        createdAt: providedAt,
      });

      expect(prismaMock.userBodyMetric.findFirst).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          createdAt: { gte: startOfDay(providedAt), lte: endOfDay(providedAt) },
        },
      });
      expect(prismaMock.userBodyMetric.create).toHaveBeenCalledWith({
        data: { userId: 'u-1', weightKg: 75.5, createdAt: providedAt },
      });
    });

    it('updates the existing metric of the same day instead of creating', async () => {
      const existing = {
        id: 'm-1',
        userId: 'u-1',
        weightKg: decimal(80),
        createdAt,
      };
      prismaMock.userBodyMetric.findFirst.mockResolvedValue(existing);
      prismaMock.userBodyMetric.update.mockResolvedValue({
        ...existing,
        weightKg: decimal(75.5),
      });

      await expect(
        service.upsert('u-1', { ...input, createdAt }),
      ).resolves.toEqual({ ...existing, weightKg: decimal(75.5) });

      expect(prismaMock.userBodyMetric.create).not.toHaveBeenCalled();
      expect(prismaMock.userBodyMetric.update).toHaveBeenCalledWith({
        where: { id: 'm-1' },
        data: { weightKg: 75.5 },
      });
    });

    it('uses the provided transaction client for reads and writes', async () => {
      const existing = { id: 'm-1', userId: 'u-1' };
      const tx = {
        userBodyMetric: {
          findFirst: vi.fn().mockResolvedValue(existing),
          update: vi.fn().mockResolvedValue({
            ...existing,
            weightKg: decimal(75.5),
          }),
        },
      } as unknown as Prisma.TransactionClient;

      await expect(
        service.upsert('u-1', { ...input, createdAt }, tx),
      ).resolves.toEqual({ ...existing, weightKg: decimal(75.5) });

      expect(prismaMock.userBodyMetric.findFirst).not.toHaveBeenCalled();
      expect(prismaMock.userBodyMetric.update).not.toHaveBeenCalled();
      expect(tx.userBodyMetric.findFirst).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          createdAt: { gte: startOfDay(createdAt), lte: endOfDay(createdAt) },
        },
      });
      expect(tx.userBodyMetric.update).toHaveBeenCalledWith({
        where: { id: 'm-1' },
        data: { weightKg: 75.5 },
      });
    });
  });

  describe('findMany', () => {
    it('returns metrics with weightKg converted from Decimal to number', async () => {
      const firstCreatedAt = new Date('2025-01-15T10:00:00Z');
      const secondCreatedAt = new Date('2025-01-10T09:00:00Z');
      prismaMock.userBodyMetric.findMany.mockResolvedValue([
        {
          id: 'm-1',
          userId: 'u-1',
          weightKg: decimal(75.5),
          createdAt: firstCreatedAt,
        },
        {
          id: 'm-2',
          userId: 'u-1',
          weightKg: decimal(80.25),
          createdAt: secondCreatedAt,
        },
      ]);

      await expect(service.findMany('u-1')).resolves.toEqual([
        {
          id: 'm-1',
          userId: 'u-1',
          weightKg: 75.5,
          createdAt: firstCreatedAt,
        },
        {
          id: 'm-2',
          userId: 'u-1',
          weightKg: 80.25,
          createdAt: secondCreatedAt,
        },
      ]);

      expect(prismaMock.userBodyMetric.findMany).toHaveBeenCalledWith({
        where: { userId: 'u-1' },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('applies the date range filter when provided', async () => {
      prismaMock.userBodyMetric.findMany.mockResolvedValue([]);
      const filter: BodyMetricFilter = {
        from: new Date('2025-01-01T00:00:00Z'),
        to: new Date('2025-01-31T23:59:59Z'),
      };

      await service.findMany('u-1', filter);

      expect(prismaMock.userBodyMetric.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          createdAt: { gte: filter.from, lte: filter.to },
        },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('returns an empty array when no metrics exist', async () => {
      prismaMock.userBodyMetric.findMany.mockResolvedValue([]);

      await expect(service.findMany('u-1')).resolves.toEqual([]);
    });
  });

  describe('update', () => {
    it('updates the metric by id', async () => {
      const updated = {
        id: 'm-1',
        userId: 'u-1',
        weightKg: decimal(72.5),
        createdAt: new Date('2025-01-15T10:00:00Z'),
      };
      prismaMock.userBodyMetric.update.mockResolvedValue(updated);

      await expect(service.update('m-1', { weightKg: 72.5 })).resolves.toEqual(
        updated,
      );
      expect(prismaMock.userBodyMetric.update).toHaveBeenCalledWith({
        where: { id: 'm-1' },
        data: { weightKg: 72.5 },
      });
    });

    it('uses the provided transaction client', async () => {
      const tx = {
        userBodyMetric: {
          update: vi.fn().mockResolvedValue({ id: 'm-1' }),
        },
      } as unknown as Prisma.TransactionClient;

      await service.update('m-1', { weightKg: 72.5 }, tx);

      expect(prismaMock.userBodyMetric.update).not.toHaveBeenCalled();
      expect(tx.userBodyMetric.update).toHaveBeenCalledWith({
        where: { id: 'm-1' },
        data: { weightKg: 72.5 },
      });
    });
  });

  describe('getStats', () => {
    const birthday = new Date('1990-01-01');
    const createdAt = new Date('2025-01-15T10:00:00Z');

    beforeEach(() => {
      profileMock.findByIdOrThrow.mockResolvedValue({
        id: 'u-1',
        heightCm: 180,
        sex: Sex.male,
        birthday,
      });
    });

    it('computes BMI and CUN-BAE body fat percent for each metric', async () => {
      vi.setSystemTime(new Date('2025-06-01T12:00:00Z'));
      prismaMock.userBodyMetric.findMany.mockResolvedValue([
        {
          id: 'm-1',
          userId: 'u-1',
          weightKg: decimal(80),
          createdAt,
        },
      ]);

      const result = await service.getStats('u-1');

      // heightM = 1.8, BMI = 80 / 1.8^2 = 24.691... -> 24.69
      expect(result).toEqual([
        {
          id: 'm-1',
          weightKg: 80,
          bmi: 24.69,
          bodyFatPercent: 22.28,
          createdAt,
        },
      ]);
    });

    it('passes the filter to findMany', async () => {
      prismaMock.userBodyMetric.findMany.mockResolvedValue([]);
      const filter: BodyMetricFilter = {
        from: new Date('2025-01-01'),
        to: new Date('2025-01-31'),
      };

      await service.getStats('u-1', filter);

      expect(prismaMock.userBodyMetric.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          createdAt: { gte: filter.from, lte: filter.to },
        },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('propagates the error when the profile is not found', async () => {
      const error = new NotFoundException('Profile not found');
      profileMock.findByIdOrThrow.mockRejectedValue(error);
      prismaMock.userBodyMetric.findMany.mockResolvedValue([]);

      await expect(service.getStats('u-1')).rejects.toBe(error);
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });
});
