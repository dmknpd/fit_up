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
import { CreateLocationInput, UpdateLocationInput } from './location.input';
import { LocationService } from './location.service';

describe('LocationService', () => {
  let service: LocationService;

  const prisma = mockDeep<PrismaService>();
  const tx = mockDeep<Prisma.TransactionClient>();
  const auditLogService = mockDeep<AuditLogService>();
  const cache = mockCacheService();

  const adminId = 'admin-1';

  const locationRow = {
    id: 'l-1',
    name: 'dark forest',
    description: 'A gloomy forest',
    positionX: 10,
    positionY: 0,
    positionZ: -4,
    baseDuration: 30,
    baseReward: 25,
    requiredLevel: 3,
    createdAt: new Date('2026-01-15T10:00:00Z'),
    updatedAt: new Date('2026-01-15T10:00:00Z'),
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

    service = new LocationService(prisma, auditLogService);
  });

  afterEach(() => {
    resetCacheService();
    vi.useRealTimers();
  });

  describe('create', () => {
    const input: CreateLocationInput = {
      name: 'Dark Forest',
      description: 'A gloomy forest',
      positionX: 10,
      positionY: 0,
      positionZ: -4,
      baseDuration: 30,
      baseReward: 25,
      requiredLevel: 3,
    };

    it('creates a location', async () => {
      tx.location.create.mockResolvedValue(locationRow);

      await expect(service.create(input, adminId)).resolves.toEqual(
        locationRow,
      );

      expect(tx.location.create).toHaveBeenCalledWith({ data: input });
    });

    it('audits the created location in the same transaction', async () => {
      tx.location.create.mockResolvedValue(locationRow);

      await service.create(input, adminId);

      expect(auditLogService.logCreate).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.location,
          entityId: 'l-1',
          after: locationRow,
        },
        tx,
      );
    });

    it('propagates database errors without auditing', async () => {
      const dbError = new Error('database is down');
      tx.location.create.mockRejectedValue(dbError);

      await expect(service.create(input, adminId)).rejects.toBe(dbError);

      expect(auditLogService.logCreate).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('returns all active locations ordered by name', async () => {
      prisma.location.findMany.mockResolvedValue([locationRow]);

      await expect(service.findAll()).resolves.toEqual([locationRow]);

      expect(prisma.location.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        orderBy: { name: 'asc' },
      });
    });

    it('returns an empty list when there are no locations', async () => {
      prisma.location.findMany.mockResolvedValue([]);

      await expect(service.findAll()).resolves.toEqual([]);
    });
  });

  describe('findByIdOrThrow', () => {
    it('returns the location with the given id', async () => {
      prisma.location.findUnique.mockResolvedValue(locationRow);

      await expect(service.findByIdOrThrow('l-1')).resolves.toEqual(
        locationRow,
      );

      expect(prisma.location.findUnique).toHaveBeenCalledWith({
        where: { id: 'l-1', deletedAt: null },
      });
    });

    it('throws NotFoundException when the location does not exist', async () => {
      prisma.location.findUnique.mockResolvedValue(null);

      await expect(service.findByIdOrThrow('l-1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    const input: UpdateLocationInput = {
      id: 'l-1',
      name: 'Sunny Meadow',
      description: null,
      positionX: 1,
      positionY: 2,
      positionZ: 3,
      baseDuration: 60,
      baseReward: 50,
      requiredLevel: 5,
    };

    it('throws NotFoundException when the location does not exist', async () => {
      prisma.location.findUnique.mockResolvedValue(null);

      await expect(service.update(input, adminId)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(auditLogService.logUpdate).not.toHaveBeenCalled();
    });

    it('updates the location', async () => {
      prisma.location.findUnique.mockResolvedValue(locationRow);
      tx.location.update.mockResolvedValue({ ...locationRow, ...input });

      await expect(service.update(input, adminId)).resolves.toEqual({
        ...locationRow,
        ...input,
      });

      expect(tx.location.update).toHaveBeenCalledWith({
        where: { id: 'l-1', deletedAt: null },
        data: {
          name: 'Sunny Meadow',
          description: null,
          positionX: 1,
          positionY: 2,
          positionZ: 3,
          baseDuration: 60,
          baseReward: 50,
          requiredLevel: 5,
        },
      });
    });

    it('audits the before and after snapshots in the same transaction', async () => {
      const updatedRow = { ...locationRow, name: 'Sunny Meadow' };
      prisma.location.findUnique.mockResolvedValue(locationRow);
      tx.location.update.mockResolvedValue(updatedRow);

      await service.update(input, adminId);

      expect(auditLogService.logUpdate).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.location,
          entityId: 'l-1',
          before: locationRow,
          after: updatedRow,
        },
        tx,
      );
    });
  });

  describe('delete', () => {
    it('soft-deletes the location by setting deletedAt', async () => {
      const deletedAt = new Date('2026-01-15T10:00:00Z');
      vi.useFakeTimers({ now: deletedAt });
      prisma.location.findUnique.mockResolvedValue(locationRow);
      tx.location.update.mockResolvedValue({ ...locationRow, deletedAt });

      await expect(service.delete('l-1', adminId)).resolves.toEqual({
        ...locationRow,
        deletedAt,
      });

      expect(tx.location.update).toHaveBeenCalledWith({
        where: { id: 'l-1' },
        data: { deletedAt },
      });
    });

    it('audits the deleted snapshot in the same transaction', async () => {
      prisma.location.findUnique.mockResolvedValue(locationRow);
      tx.location.update.mockResolvedValue({
        ...locationRow,
        deletedAt: new Date('2026-01-15T10:00:00Z'),
      });

      await service.delete('l-1', adminId);

      expect(auditLogService.logDelete).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.location,
          entityId: 'l-1',
          before: locationRow,
        },
        tx,
      );
    });

    it('throws NotFoundException when the location does not exist', async () => {
      prisma.location.findUnique.mockResolvedValue(null);

      await expect(service.delete('l-1', adminId)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(auditLogService.logDelete).not.toHaveBeenCalled();
    });
  });
});
