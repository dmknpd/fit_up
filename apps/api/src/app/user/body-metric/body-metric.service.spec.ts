import { NotFoundException } from '@nestjs/common';
import { endOfDay, startOfDay } from 'date-fns';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { Prisma } from '../../prisma/generated/client';
import { Sex } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { ProfileService } from '../profile/profile.service';
import { CreateBodyMetricInput, BodyMetricFilter } from './body-metric.input';
import { BodyMetricService } from './body-metric.service';

describe('BodyMetricService', () => {
  let service: BodyMetricService;

  const prisma = mockDeep<PrismaService>();
  const profileService = mockDeep<ProfileService>();

  const decimal = (value: number) => new Prisma.Decimal(value);

  const profile = {
    id: 'u-1',
    username: 'alex',
    avatarPath: null,
    sex: Sex.male,
    heightCm: 180,
    birthday: new Date('1990-01-01'),
    balance: 0,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
  };

  beforeEach(() => {
    mockReset(prisma);
    mockReset(profileService);
    service = new BodyMetricService(prisma, profileService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('upsert', () => {
    const input: CreateBodyMetricInput = { weightKg: 75.5 };
    const createdAt = new Date('2026-01-15T10:00:00Z');

    it('creates a new metric when no metric exists for that day', async () => {
      vi.useFakeTimers({ now: createdAt });
      prisma.userBodyMetric.findFirst.mockResolvedValue(null);
      prisma.userBodyMetric.create.mockResolvedValue({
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

      expect(prisma.userBodyMetric.findFirst).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          createdAt: { gte: startOfDay(createdAt), lte: endOfDay(createdAt) },
        },
      });
      expect(prisma.userBodyMetric.create).toHaveBeenCalledWith({
        data: { userId: 'u-1', weightKg: 75.5, createdAt },
      });
    });

    it('uses the provided createdAt for the day window and the stored date', async () => {
      const providedAt = new Date('2026-12-31T23:30:00Z');
      prisma.userBodyMetric.findFirst.mockResolvedValue(null);
      prisma.userBodyMetric.create.mockResolvedValue({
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

      expect(prisma.userBodyMetric.findFirst).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          createdAt: { gte: startOfDay(providedAt), lte: endOfDay(providedAt) },
        },
      });
      expect(prisma.userBodyMetric.create).toHaveBeenCalledWith({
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
      prisma.userBodyMetric.findFirst.mockResolvedValue(existing);
      prisma.userBodyMetric.update.mockResolvedValue({
        ...existing,
        weightKg: decimal(75.5),
      });

      await expect(
        service.upsert('u-1', { ...input, createdAt }),
      ).resolves.toEqual({ ...existing, weightKg: decimal(75.5) });

      expect(prisma.userBodyMetric.create).not.toHaveBeenCalled();
      expect(prisma.userBodyMetric.update).toHaveBeenCalledWith({
        where: { id: 'm-1' },
        data: { weightKg: 75.5 },
      });
    });

    it('uses the provided transaction client for reads and writes', async () => {
      const existing = {
        id: 'm-1',
        userId: 'u-1',
        weightKg: decimal(80),
        createdAt,
      };
      const tx = mockDeep<Prisma.TransactionClient>();
      tx.userBodyMetric.findFirst.mockResolvedValue(existing);
      tx.userBodyMetric.update.mockResolvedValue({
        ...existing,
        weightKg: decimal(75.5),
      });

      await expect(
        service.upsert('u-1', { ...input, createdAt }, tx),
      ).resolves.toEqual({ ...existing, weightKg: decimal(75.5) });

      expect(prisma.userBodyMetric.findFirst).not.toHaveBeenCalled();
      expect(prisma.userBodyMetric.update).not.toHaveBeenCalled();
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
      const firstCreatedAt = new Date('2026-01-15T10:00:00Z');
      const secondCreatedAt = new Date('2026-01-10T09:00:00Z');
      prisma.userBodyMetric.findMany.mockResolvedValue([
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

      expect(prisma.userBodyMetric.findMany).toHaveBeenCalledWith({
        where: { userId: 'u-1' },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('applies the date range filter when provided', async () => {
      prisma.userBodyMetric.findMany.mockResolvedValue([]);
      const filter: BodyMetricFilter = {
        from: new Date('2026-01-01T00:00:00Z'),
        to: new Date('2026-01-31T23:59:59Z'),
      };

      await service.findMany('u-1', filter);

      expect(prisma.userBodyMetric.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          createdAt: { gte: filter.from, lte: filter.to },
        },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('returns an empty array when no metrics exist', async () => {
      prisma.userBodyMetric.findMany.mockResolvedValue([]);

      await expect(service.findMany('u-1')).resolves.toEqual([]);
    });
  });

  describe('update', () => {
    it('updates the metric by id', async () => {
      const updated = {
        id: 'm-1',
        userId: 'u-1',
        weightKg: decimal(72.5),
        createdAt: new Date('2026-01-15T10:00:00Z'),
      };
      prisma.userBodyMetric.update.mockResolvedValue(updated);

      await expect(service.update('m-1', { weightKg: 72.5 })).resolves.toEqual(
        updated,
      );
      expect(prisma.userBodyMetric.update).toHaveBeenCalledWith({
        where: { id: 'm-1' },
        data: { weightKg: 72.5 },
      });
    });

    it('uses the provided transaction client', async () => {
      const tx = mockDeep<Prisma.TransactionClient>();
      tx.userBodyMetric.update.mockResolvedValue({
        id: 'm-1',
        userId: 'u-1',
        weightKg: decimal(72.5),
        createdAt: new Date('2026-01-15T10:00:00Z'),
      });

      await service.update('m-1', { weightKg: 72.5 }, tx);

      expect(prisma.userBodyMetric.update).not.toHaveBeenCalled();
      expect(tx.userBodyMetric.update).toHaveBeenCalledWith({
        where: { id: 'm-1' },
        data: { weightKg: 72.5 },
      });
    });
  });

  describe('getStats', () => {
    const createdAt = new Date('2026-01-15T10:00:00Z');

    beforeEach(() => {
      profileService.findByIdOrThrow.mockResolvedValue(profile);
    });

    it('computes BMI and CUN-BAE body fat percent for each metric', async () => {
      vi.useFakeTimers({ now: new Date('2026-06-01T12:00:00Z') });
      prisma.userBodyMetric.findMany.mockResolvedValue([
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
          bodyFatPercent: 22.42,
          createdAt,
        },
      ]);
    });

    it('passes the filter to findMany', async () => {
      prisma.userBodyMetric.findMany.mockResolvedValue([]);
      const filter: BodyMetricFilter = {
        from: new Date('2026-01-01'),
        to: new Date('2026-01-31'),
      };

      await service.getStats('u-1', filter);

      expect(prisma.userBodyMetric.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          createdAt: { gte: filter.from, lte: filter.to },
        },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('propagates the error when the profile is not found', async () => {
      const error = new NotFoundException('Profile not found');
      profileService.findByIdOrThrow.mockRejectedValue(error);
      prisma.userBodyMetric.findMany.mockResolvedValue([]);

      await expect(service.getStats('u-1')).rejects.toBe(error);
    });
  });
});
