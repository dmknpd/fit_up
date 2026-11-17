import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { AuditLogService } from '../../audit/audit-log.service';
import type { Prisma } from '../../prisma/generated/client';
import { AuditEntity, Currency } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { mockCacheService } from '../../cache/cache.testing';
import {
  registerCacheService,
  resetCacheService,
} from '../../cache/cache.registry';
import type { StorageQueueService } from '../../queue/storage/storage-queue.service';
import { CreateCoinPackInput, UpdateCoinPackInput } from './coin-pack.input';
import { CoinPackService } from './coin-pack.service';

describe('CoinPackService', () => {
  let service: CoinPackService;

  const prisma = mockDeep<PrismaService>();
  const tx = mockDeep<Prisma.TransactionClient>();
  const storageQueue = mockDeep<StorageQueueService>();
  const auditLogService = mockDeep<AuditLogService>();
  const cache = mockCacheService();

  const adminId = 'admin-1';

  const coinPackRow = {
    id: 'cp-1',
    name: 'starter pack',
    imgPath: 'coin-packs/starter.png',
    coins: 100,
    price: 499,
    currency: Currency.USD,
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

    service = new CoinPackService(prisma, storageQueue, auditLogService);
  });

  afterEach(() => {
    resetCacheService();
    vi.useRealTimers();
  });

  describe('create', () => {
    const input: CreateCoinPackInput = {
      name: 'starter pack',
      imgPath: 'coin-packs/starter.png',
      coins: 100,
      price: 499,
      currency: 'USD',
    };

    it('creates the coin pack', async () => {
      tx.coinPack.create.mockResolvedValue(coinPackRow);

      await expect(service.create(input, adminId)).resolves.toEqual(
        coinPackRow,
      );

      expect(tx.coinPack.create).toHaveBeenCalledWith({ data: input });
    });

    it('audits the created coin pack in the same transaction', async () => {
      tx.coinPack.create.mockResolvedValue(coinPackRow);

      await service.create(input, adminId);

      expect(auditLogService.logCreate).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.coin_pack,
          entityId: 'cp-1',
          after: coinPackRow,
        },
        tx,
      );
    });

    it('propagates database errors without auditing', async () => {
      const dbError = new Error('database is down');
      tx.coinPack.create.mockRejectedValue(dbError);

      await expect(service.create(input, adminId)).rejects.toBe(dbError);

      expect(auditLogService.logCreate).not.toHaveBeenCalled();
    });
  });

  describe('findPaginated', () => {
    it('returns the requested page of active coin packs ordered by coins ascending', async () => {
      prisma.coinPack.findMany.mockResolvedValue([coinPackRow]);
      prisma.coinPack.count.mockResolvedValue(42);

      await expect(
        service.findPaginated({ page: 2, limit: 12 }),
      ).resolves.toEqual({
        items: [coinPackRow],
        pagination: {
          page: 2,
          limit: 12,
          totalCount: 42,
          totalPages: 4,
        },
      });

      expect(prisma.coinPack.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        skip: 12,
        take: 12,
        orderBy: [{ coins: 'asc' }, { createdAt: 'desc' }],
      });
      expect(prisma.coinPack.count).toHaveBeenCalledWith({
        where: { deletedAt: null },
      });
    });

    it('returns zero total pages when there are no coin packs', async () => {
      prisma.coinPack.findMany.mockResolvedValue([]);
      prisma.coinPack.count.mockResolvedValue(0);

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
    it('returns the coin pack with the given id', async () => {
      prisma.coinPack.findUnique.mockResolvedValue(coinPackRow);

      await expect(service.findByIdOrThrow('cp-1')).resolves.toEqual(
        coinPackRow,
      );

      expect(prisma.coinPack.findUnique).toHaveBeenCalledWith({
        where: { id: 'cp-1', deletedAt: null },
      });
    });

    it('throws NotFoundException when the coin pack does not exist', async () => {
      prisma.coinPack.findUnique.mockResolvedValue(null);

      await expect(service.findByIdOrThrow('cp-1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    const input: UpdateCoinPackInput = {
      id: 'cp-1',
      name: 'starter pack',
      imgPath: 'coin-packs/starter.png',
    };

    it('throws NotFoundException when the coin pack does not exist', async () => {
      prisma.coinPack.findUnique.mockResolvedValue(null);

      await expect(service.update(input, adminId)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(auditLogService.logUpdate).not.toHaveBeenCalled();
    });

    it('updates only the name and image', async () => {
      prisma.coinPack.findUnique.mockResolvedValue(coinPackRow);
      tx.coinPack.update.mockResolvedValue(coinPackRow);

      await expect(service.update(input, adminId)).resolves.toEqual(
        coinPackRow,
      );

      expect(tx.coinPack.update).toHaveBeenCalledWith({
        where: { id: 'cp-1', deletedAt: null },
        data: { name: 'starter pack', imgPath: 'coin-packs/starter.png' },
      });
      expect(storageQueue.delete).not.toHaveBeenCalled();
    });

    it('audits the before and after snapshots in the same transaction', async () => {
      const updatedRow = { ...coinPackRow, name: 'big pack' };
      prisma.coinPack.findUnique.mockResolvedValue(coinPackRow);
      tx.coinPack.update.mockResolvedValue(updatedRow);

      await service.update({ ...input, name: 'big pack' }, adminId);

      expect(auditLogService.logUpdate).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.coin_pack,
          entityId: 'cp-1',
          before: coinPackRow,
          after: updatedRow,
        },
        tx,
      );
    });

    it('deletes the previous image when it is replaced', async () => {
      prisma.coinPack.findUnique.mockResolvedValue({
        ...coinPackRow,
        imgPath: 'coin-packs/old.png',
      });
      tx.coinPack.update.mockResolvedValue({
        ...coinPackRow,
        imgPath: 'coin-packs/new.png',
      });

      await service.update(
        {
          ...input,
          imgPath: 'coin-packs/new.png',
        },
        adminId,
      );

      expect(storageQueue.delete).toHaveBeenCalledWith('coin-packs/old.png');
    });

    it('does not delete the image when it stays the same', async () => {
      prisma.coinPack.findUnique.mockResolvedValue({
        ...coinPackRow,
        imgPath: 'coin-packs/same.png',
      });
      tx.coinPack.update.mockResolvedValue({
        ...coinPackRow,
        imgPath: 'coin-packs/same.png',
      });

      await service.update(
        {
          ...input,
          imgPath: 'coin-packs/same.png',
        },
        adminId,
      );

      expect(storageQueue.delete).not.toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('soft-deletes the coin pack by setting deletedAt', async () => {
      const deletedAt = new Date('2026-01-15T10:00:00Z');
      vi.useFakeTimers({ now: deletedAt });
      prisma.coinPack.findUnique.mockResolvedValue(coinPackRow);
      tx.coinPack.update.mockResolvedValue({ ...coinPackRow, deletedAt });

      await expect(service.delete('cp-1', adminId)).resolves.toEqual({
        ...coinPackRow,
        deletedAt,
      });

      expect(tx.coinPack.update).toHaveBeenCalledWith({
        where: { id: 'cp-1' },
        data: { deletedAt },
      });
      expect(storageQueue.delete).not.toHaveBeenCalled();
    });

    it('audits the deleted snapshot in the same transaction', async () => {
      prisma.coinPack.findUnique.mockResolvedValue(coinPackRow);
      tx.coinPack.update.mockResolvedValue({
        ...coinPackRow,
        deletedAt: new Date('2026-01-15T10:00:00Z'),
      });

      await service.delete('cp-1', adminId);

      expect(auditLogService.logDelete).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.coin_pack,
          entityId: 'cp-1',
          before: coinPackRow,
        },
        tx,
      );
    });

    it('throws NotFoundException when the coin pack does not exist', async () => {
      prisma.coinPack.findUnique.mockResolvedValue(null);

      await expect(service.delete('cp-1', adminId)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(auditLogService.logDelete).not.toHaveBeenCalled();
    });
  });
});
