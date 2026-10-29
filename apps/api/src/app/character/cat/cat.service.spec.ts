import {
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { PrismaService } from '../../prisma/prisma.service';
import type { Prisma } from '../../prisma/generated/client';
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
  const storageQueue = mockDeep<StorageQueueService>();
  const cache = mockCacheService();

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
    mockReset(storageQueue);
    registerCacheService(cache);
    service = new CatService(prisma, storageQueue);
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
      prisma.cat.create.mockResolvedValue(catRow);

      await expect(service.create(input)).resolves.toEqual(catRow);

      expect(prisma.cat.create).toHaveBeenCalledWith({ data: input });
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

  describe('findOptions', () => {
    it('returns active cats ordered by name with only the picker fields', async () => {
      prisma.cat.findMany.mockResolvedValue([catRow]);

      await expect(service.findOptions()).resolves.toEqual([catRow]);

      expect(prisma.cat.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        orderBy: { name: 'asc' },
        select: { id: true, name: true, imgPath: true },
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
      const tx = mockDeep<Prisma.TransactionClient>();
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
      prisma.cat.updateMany.mockResolvedValue({ count: 1 });
      prisma.cat.update.mockResolvedValue(promoted);
      prisma.$transaction.mockImplementation(async (callback) =>
        callback(prisma as unknown as Prisma.TransactionClient),
      );

      await expect(service.setDefault('c-2')).resolves.toEqual(promoted);

      expect(prisma.cat.updateMany).toHaveBeenCalledWith({
        where: { isDefault: true, id: { not: 'c-2' } },
        data: { isDefault: false },
      });
      expect(prisma.cat.update).toHaveBeenCalledWith({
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

      await expect(service.update(input)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.cat.update).not.toHaveBeenCalled();
    });

    it('updates the cat', async () => {
      prisma.cat.findUnique.mockResolvedValue(catRow);
      prisma.cat.update.mockResolvedValue(catRow);

      await expect(service.update(input)).resolves.toEqual(catRow);

      expect(prisma.cat.update).toHaveBeenCalledWith({
        where: { id: 'c-1', deletedAt: null },
        data: { name: 'theodore', imgPath: 'cats/theodore.png', price: 0 },
      });
      expect(storageQueue.delete).not.toHaveBeenCalled();
    });

    it('deletes the previous image when it is replaced', async () => {
      prisma.cat.findUnique.mockResolvedValue({
        ...catRow,
        imgPath: 'cats/old.png',
      });
      prisma.cat.update.mockResolvedValue({
        ...catRow,
        imgPath: 'cats/new.png',
      });

      await service.update({ ...input, imgPath: 'cats/new.png' });

      expect(storageQueue.delete).toHaveBeenCalledWith('cats/old.png');
    });

    it('does not delete the image when it stays the same', async () => {
      prisma.cat.findUnique.mockResolvedValue({
        ...catRow,
        imgPath: 'cats/same.png',
      });
      prisma.cat.update.mockResolvedValue({
        ...catRow,
        imgPath: 'cats/same.png',
      });

      await service.update({ ...input, imgPath: 'cats/same.png' });

      expect(storageQueue.delete).not.toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('soft-deletes the cat by setting deletedAt', async () => {
      const deletedAt = new Date('2026-01-15T10:00:00Z');
      vi.useFakeTimers({ now: deletedAt });
      prisma.cat.findUnique.mockResolvedValue({ ...catRow, isDefault: false });
      prisma.cat.update.mockResolvedValue({ ...catRow, deletedAt });

      await expect(service.delete('c-1')).resolves.toEqual({
        ...catRow,
        deletedAt,
      });

      expect(prisma.cat.update).toHaveBeenCalledWith({
        where: { id: 'c-1' },
        data: { deletedAt },
      });
      expect(storageQueue.delete).not.toHaveBeenCalled();
    });

    it('throws ConflictException when the cat is the default one', async () => {
      prisma.cat.findUnique.mockResolvedValue({ ...catRow, isDefault: true });

      await expect(service.delete('c-1')).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(prisma.cat.update).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when the cat does not exist', async () => {
      prisma.cat.findUnique.mockResolvedValue(null);

      await expect(service.delete('c-1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.cat.update).not.toHaveBeenCalled();
    });
  });
});
