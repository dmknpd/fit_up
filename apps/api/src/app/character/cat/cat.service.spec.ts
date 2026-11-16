import {
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { AuditLogService } from '../../audit/audit-log.service';
import { PrismaService } from '../../prisma/prisma.service';
import type { Prisma } from '../../prisma/generated/client';
import { AuditEntity } from '../../prisma/generated/enums';
import { mockCacheService } from '../../cache/cache.testing';
import {
  registerCacheService,
  resetCacheService,
} from '../../cache/cache.registry';
import type { StorageQueueService } from '../../queue/storage/storage-queue.service';
import { CreateCatInput, UpdateCatInput } from './cat.input';
import { CatService } from './cat.service';

describe('CatService', () => {
  let service: CatService;

  const prisma = mockDeep<PrismaService>();
  const tx = mockDeep<Prisma.TransactionClient>();
  const storageQueue = mockDeep<StorageQueueService>();
  const auditLogService = mockDeep<AuditLogService>();
  const cache = mockCacheService();

  const adminId = 'admin-1';

  const catRow = {
    id: 'c-1',
    name: 'theodore',
    imgPath: 'cats/theodore.png',
    price: 0,
    isDefault: false,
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

    service = new CatService(prisma, storageQueue, auditLogService);
  });

  afterEach(() => {
    resetCacheService();
    vi.useRealTimers();
  });

  describe('create', () => {
    const input: CreateCatInput = {
      name: 'theodore',
      imgPath: 'cats/theodore.png',
      price: 0,
    };

    it('creates a cat with the given input', async () => {
      tx.cat.create.mockResolvedValue(catRow);

      await expect(service.create(adminId, input)).resolves.toEqual(catRow);

      expect(tx.cat.create).toHaveBeenCalledWith({ data: input });
    });

    it('audits the created cat in the same transaction', async () => {
      tx.cat.create.mockResolvedValue(catRow);

      await service.create(adminId, input);

      expect(auditLogService.logCreate).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.cat,
          entityId: 'c-1',
          after: catRow,
        },
        tx,
      );
    });

    it('propagates database errors without auditing', async () => {
      const dbError = new Error('database is down');
      tx.cat.create.mockRejectedValue(dbError);

      await expect(service.create(adminId, input)).rejects.toBe(dbError);

      expect(auditLogService.logCreate).not.toHaveBeenCalled();
    });
  });

  describe('findPaginated', () => {
    it('returns the requested page of active cats ordered by createdAt', async () => {
      prisma.cat.findMany.mockResolvedValue([catRow]);
      prisma.cat.count.mockResolvedValue(42);

      await expect(
        service.findPaginated({ page: 2, limit: 12 }),
      ).resolves.toEqual({
        items: [catRow],
        pagination: {
          page: 2,
          limit: 12,
          totalCount: 42,
          totalPages: 4,
        },
      });

      expect(prisma.cat.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        skip: 12,
        take: 12,
        orderBy: { createdAt: 'desc' },
      });
      expect(prisma.cat.count).toHaveBeenCalledWith({
        where: { deletedAt: null },
      });
    });

    it('returns zero total pages when there are no cats', async () => {
      prisma.cat.findMany.mockResolvedValue([]);
      prisma.cat.count.mockResolvedValue(0);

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
    it('returns the cat with the given id', async () => {
      prisma.cat.findUnique.mockResolvedValue(catRow);

      await expect(service.findByIdOrThrow('c-1')).resolves.toEqual(catRow);

      expect(prisma.cat.findUnique).toHaveBeenCalledWith({
        where: { id: 'c-1', deletedAt: null },
      });
    });

    it('throws NotFoundException when the cat does not exist', async () => {
      prisma.cat.findUnique.mockResolvedValue(null);

      await expect(service.findByIdOrThrow('c-1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('resolves the query through the given transaction client', async () => {
      tx.cat.findUnique.mockResolvedValue(catRow);

      await expect(service.findByIdOrThrow('c-1', tx)).resolves.toEqual(catRow);

      expect(tx.cat.findUnique).toHaveBeenCalled();
      expect(prisma.cat.findUnique).not.toHaveBeenCalled();
    });
  });

  describe('findDefaultOrThrow', () => {
    it('returns the active default cat', async () => {
      const defaultCat = { ...catRow, isDefault: true };
      prisma.cat.findFirst.mockResolvedValue(defaultCat);

      await expect(service.findDefaultOrThrow()).resolves.toEqual(defaultCat);

      expect(prisma.cat.findFirst).toHaveBeenCalledWith({
        where: { isDefault: true, deletedAt: null },
      });
    });

    it('reads through the given transaction client', async () => {
      tx.cat.findFirst.mockResolvedValue(catRow);

      await service.findDefaultOrThrow(tx);

      expect(tx.cat.findFirst).toHaveBeenCalledWith({
        where: { isDefault: true, deletedAt: null },
      });
      expect(prisma.cat.findFirst).not.toHaveBeenCalled();
    });

    it('throws when no default cat is configured', async () => {
      prisma.cat.findFirst.mockResolvedValue(null);

      await expect(service.findDefaultOrThrow()).rejects.toBeInstanceOf(
        InternalServerErrorException,
      );
    });
  });

  describe('setDefault', () => {
    it('demotes the previous default and promotes the given cat', async () => {
      const promoted = { ...catRow, id: 'c-2', isDefault: true };
      prisma.cat.findUnique.mockResolvedValue({
        ...promoted,
        isDefault: false,
      });
      tx.cat.updateMany.mockResolvedValue({ count: 1 });
      tx.cat.update.mockResolvedValue(promoted);

      await expect(service.setDefault('c-2')).resolves.toEqual(promoted);

      expect(tx.cat.updateMany).toHaveBeenCalledWith({
        where: { isDefault: true, id: { not: 'c-2' } },
        data: { isDefault: false },
      });
      expect(tx.cat.update).toHaveBeenCalledWith({
        where: { id: 'c-2' },
        data: { isDefault: true },
      });
    });

    it('throws NotFoundException when the cat does not exist', async () => {
      prisma.cat.findUnique.mockResolvedValue(null);

      await expect(service.setDefault('c-1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    const input: UpdateCatInput = {
      id: 'c-1',
      name: 'theodore',
      imgPath: 'cats/theodore.png',
      price: 0,
    };

    it('throws NotFoundException when the cat does not exist', async () => {
      prisma.cat.findUnique.mockResolvedValue(null);

      await expect(service.update(adminId, input)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(auditLogService.logUpdate).not.toHaveBeenCalled();
    });

    it('updates the cat', async () => {
      prisma.cat.findUnique.mockResolvedValue(catRow);
      tx.cat.update.mockResolvedValue(catRow);

      await expect(service.update(adminId, input)).resolves.toEqual(catRow);

      expect(tx.cat.update).toHaveBeenCalledWith({
        where: { id: 'c-1', deletedAt: null },
        data: { name: 'theodore', imgPath: 'cats/theodore.png', price: 0 },
      });
      expect(storageQueue.delete).not.toHaveBeenCalled();
    });

    it('audits the before and after snapshots in the same transaction', async () => {
      const updatedRow = { ...catRow, name: 'theodora' };
      prisma.cat.findUnique.mockResolvedValue(catRow);
      tx.cat.update.mockResolvedValue(updatedRow);

      await service.update(adminId, { ...input, name: 'theodora' });

      expect(auditLogService.logUpdate).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.cat,
          entityId: 'c-1',
          before: catRow,
          after: updatedRow,
        },
        tx,
      );
    });

    it('deletes the previous image when it is replaced', async () => {
      prisma.cat.findUnique.mockResolvedValue({
        ...catRow,
        imgPath: 'cats/old.png',
      });
      tx.cat.update.mockResolvedValue({
        ...catRow,
        imgPath: 'cats/new.png',
      });

      await service.update(adminId, { ...input, imgPath: 'cats/new.png' });

      expect(storageQueue.delete).toHaveBeenCalledWith('cats/old.png');
    });

    it('does not delete the image when it stays the same', async () => {
      prisma.cat.findUnique.mockResolvedValue({
        ...catRow,
        imgPath: 'cats/same.png',
      });
      tx.cat.update.mockResolvedValue({
        ...catRow,
        imgPath: 'cats/same.png',
      });

      await service.update(adminId, { ...input, imgPath: 'cats/same.png' });

      expect(storageQueue.delete).not.toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('soft-deletes the cat by setting deletedAt', async () => {
      const deletedAt = new Date('2026-01-15T10:00:00Z');
      vi.useFakeTimers({ now: deletedAt });
      prisma.cat.findUnique.mockResolvedValue(catRow);
      tx.cat.update.mockResolvedValue({ ...catRow, deletedAt });

      await expect(service.delete(adminId, 'c-1')).resolves.toEqual({
        ...catRow,
        deletedAt,
      });

      expect(tx.cat.update).toHaveBeenCalledWith({
        where: { id: 'c-1' },
        data: { deletedAt },
      });
      expect(storageQueue.delete).not.toHaveBeenCalled();
    });

    it('audits the deleted snapshot in the same transaction', async () => {
      prisma.cat.findUnique.mockResolvedValue(catRow);
      tx.cat.update.mockResolvedValue({
        ...catRow,
        deletedAt: new Date('2026-01-15T10:00:00Z'),
      });

      await service.delete(adminId, 'c-1');

      expect(auditLogService.logDelete).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.cat,
          entityId: 'c-1',
          before: catRow,
        },
        tx,
      );
    });

    it('throws ConflictException when the cat is the default one', async () => {
      prisma.cat.findUnique.mockResolvedValue({ ...catRow, isDefault: true });

      await expect(service.delete(adminId, 'c-1')).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(auditLogService.logDelete).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when the cat does not exist', async () => {
      prisma.cat.findUnique.mockResolvedValue(null);

      await expect(service.delete(adminId, 'c-1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });
  });
});
