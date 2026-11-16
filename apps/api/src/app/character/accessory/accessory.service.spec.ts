import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { AuditLogService } from '../../audit/audit-log.service';
import type { Prisma } from '../../prisma/generated/client';
import { AuditEntity } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { mockCacheService } from '../../cache/cache.testing';
import {
  registerCacheService,
  resetCacheService,
} from '../../cache/cache.registry';
import type { StorageQueueService } from '../../queue/storage/storage-queue.service';
import { CreateAccessoryInput, UpdateAccessoryInput } from './accessory.input';
import { AccessoryService } from './accessory.service';

describe('AccessoryService', () => {
  let service: AccessoryService;

  const prisma = mockDeep<PrismaService>();
  const tx = mockDeep<Prisma.TransactionClient>();
  const storageQueue = mockDeep<StorageQueueService>();
  const auditLogService = mockDeep<AuditLogService>();
  const cache = mockCacheService();

  const adminId = 'admin-1';

  const accessoryRow = {
    id: 'a-1',
    name: 'red band',
    imgPath: 'accessories/red-band.png',
    price: 0,
    createdAt: new Date('2026-01-15T10:00:00Z'),
    updatedAt: new Date('2026-01-15T10:00:00Z'),
    deletedAt: null,
  };

  beforeEach(() => {
    mockReset(prisma);
    mockReset(tx);
    mockReset(storageQueue);
    mockReset(auditLogService);
    registerCacheService(cache);

    prisma.$transaction.mockImplementation((fn) =>
      (fn as (client: Prisma.TransactionClient) => Promise<unknown>)(tx),
    );

    service = new AccessoryService(prisma, storageQueue, auditLogService);
  });

  afterEach(() => {
    resetCacheService();
    vi.useRealTimers();
  });

  describe('create', () => {
    const input: CreateAccessoryInput = {
      name: 'red band',
      imgPath: 'accessories/red-band.png',
      price: 0,
    };

    it('creates an accessory with the given input', async () => {
      tx.accessory.create.mockResolvedValue(accessoryRow);

      await expect(service.create(input, adminId)).resolves.toEqual(
        accessoryRow,
      );

      expect(tx.accessory.create).toHaveBeenCalledWith({ data: input });
    });

    it('audits the created accessory in the same transaction', async () => {
      tx.accessory.create.mockResolvedValue(accessoryRow);

      await service.create(input, adminId);

      expect(auditLogService.logCreate).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.accessory,
          entityId: 'a-1',
          after: accessoryRow,
        },
        tx,
      );
    });

    it('propagates database errors without auditing', async () => {
      const dbError = new Error('database is down');
      tx.accessory.create.mockRejectedValue(dbError);

      await expect(service.create(input, adminId)).rejects.toBe(dbError);

      expect(auditLogService.logCreate).not.toHaveBeenCalled();
    });
  });

  describe('findPaginated', () => {
    it('returns the requested page of active accessories ordered by createdAt', async () => {
      prisma.accessory.findMany.mockResolvedValue([accessoryRow]);
      prisma.accessory.count.mockResolvedValue(42);

      await expect(
        service.findPaginated({ page: 2, limit: 12 }),
      ).resolves.toEqual({
        items: [accessoryRow],
        pagination: {
          page: 2,
          limit: 12,
          totalCount: 42,
          totalPages: 4,
        },
      });

      expect(prisma.accessory.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        skip: 12,
        take: 12,
        orderBy: { createdAt: 'desc' },
      });
      expect(prisma.accessory.count).toHaveBeenCalledWith({
        where: { deletedAt: null },
      });
    });

    it('returns zero total pages when there are no accessories', async () => {
      prisma.accessory.findMany.mockResolvedValue([]);
      prisma.accessory.count.mockResolvedValue(0);

      await expect(
        service.findPaginated({ page: 1, limit: 12 }),
      ).resolves.toEqual({
        items: [],
        pagination: {
          page: 1,
          limit: 12,
          totalCount: 0,
          totalPages: 0,
        },
      });
    });
  });

  describe('findByIdOrThrow', () => {
    it('returns the accessory with the given id', async () => {
      prisma.accessory.findUnique.mockResolvedValue(accessoryRow);

      await expect(service.findByIdOrThrow('a-1')).resolves.toEqual(
        accessoryRow,
      );

      expect(prisma.accessory.findUnique).toHaveBeenCalledWith({
        where: { id: 'a-1', deletedAt: null },
      });
    });

    it('throws NotFoundException when the accessory does not exist', async () => {
      prisma.accessory.findUnique.mockResolvedValue(null);

      await expect(service.findByIdOrThrow('a-1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('resolves the query through the given transaction client', async () => {
      tx.accessory.findUnique.mockResolvedValue(accessoryRow);

      await expect(service.findByIdOrThrow('a-1', tx)).resolves.toEqual(
        accessoryRow,
      );

      expect(tx.accessory.findUnique).toHaveBeenCalled();
      expect(prisma.accessory.findUnique).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    const input: UpdateAccessoryInput = {
      id: 'a-1',
      name: 'red band',
      imgPath: 'accessories/red-band.png',
      price: 0,
    };

    it('throws NotFoundException when the accessory does not exist', async () => {
      prisma.accessory.findUnique.mockResolvedValue(null);

      await expect(service.update(input, adminId)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(auditLogService.logUpdate).not.toHaveBeenCalled();
    });

    it('updates the accessory', async () => {
      prisma.accessory.findUnique.mockResolvedValue(accessoryRow);
      tx.accessory.update.mockResolvedValue(accessoryRow);

      await expect(service.update(input, adminId)).resolves.toEqual(
        accessoryRow,
      );

      expect(tx.accessory.update).toHaveBeenCalledWith({
        where: { id: 'a-1', deletedAt: null },
        data: {
          name: 'red band',
          imgPath: 'accessories/red-band.png',
          price: 0,
        },
      });
      expect(storageQueue.delete).not.toHaveBeenCalled();
    });

    it('audits the before and after snapshots in the same transaction', async () => {
      const updatedRow = { ...accessoryRow, name: 'blue band' };
      prisma.accessory.findUnique.mockResolvedValue(accessoryRow);
      tx.accessory.update.mockResolvedValue(updatedRow);

      await service.update({ ...input, name: 'blue band' }, adminId);

      expect(auditLogService.logUpdate).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.accessory,
          entityId: 'a-1',
          before: accessoryRow,
          after: updatedRow,
        },
        tx,
      );
    });

    it('deletes the previous image when it is replaced', async () => {
      prisma.accessory.findUnique.mockResolvedValue({
        ...accessoryRow,
        imgPath: 'accessories/old.png',
      });
      tx.accessory.update.mockResolvedValue({
        ...accessoryRow,
        imgPath: 'accessories/new.png',
      });

      await service.update(
        {
          ...input,
          imgPath: 'accessories/new.png',
        },
        adminId,
      );

      expect(storageQueue.delete).toHaveBeenCalledWith('accessories/old.png');
    });

    it('does not delete the image when it stays the same', async () => {
      prisma.accessory.findUnique.mockResolvedValue({
        ...accessoryRow,
        imgPath: 'accessories/same.png',
      });
      tx.accessory.update.mockResolvedValue({
        ...accessoryRow,
        imgPath: 'accessories/same.png',
      });

      await service.update(
        {
          ...input,
          imgPath: 'accessories/same.png',
        },
        adminId,
      );

      expect(storageQueue.delete).not.toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('soft-deletes the accessory by setting deletedAt', async () => {
      const deletedAt = new Date('2026-01-15T10:00:00Z');
      vi.useFakeTimers({ now: deletedAt });
      prisma.accessory.findUnique.mockResolvedValue(accessoryRow);
      tx.accessory.update.mockResolvedValue({
        ...accessoryRow,
        deletedAt,
      });

      await expect(service.delete('a-1', adminId)).resolves.toEqual({
        ...accessoryRow,
        deletedAt,
      });

      expect(tx.accessory.update).toHaveBeenCalledWith({
        where: { id: 'a-1' },
        data: { deletedAt },
      });
      expect(storageQueue.delete).not.toHaveBeenCalled();
    });

    it('audits the deleted snapshot in the same transaction', async () => {
      prisma.accessory.findUnique.mockResolvedValue(accessoryRow);
      tx.accessory.update.mockResolvedValue({
        ...accessoryRow,
        deletedAt: new Date('2026-01-15T10:00:00Z'),
      });

      await service.delete('a-1', adminId);

      expect(auditLogService.logDelete).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.accessory,
          entityId: 'a-1',
          before: accessoryRow,
        },
        tx,
      );
    });

    it('throws NotFoundException when the accessory does not exist', async () => {
      prisma.accessory.findUnique.mockResolvedValue(null);

      await expect(service.delete('a-1', adminId)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(auditLogService.logDelete).not.toHaveBeenCalled();
    });
  });
});
