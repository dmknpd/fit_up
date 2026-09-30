import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { PrismaService } from '../../prisma/prisma.service';
import type { StorageQueueService } from '../../storage/queue/storage-queue.service';
import { CreateAccessoryInput, UpdateAccessoryInput } from './accessory.input';
import { AccessoryService } from './accessory.service';

describe('AccessoryService', () => {
  let service: AccessoryService;

  const prisma = mockDeep<PrismaService>();
  const storageQueue = mockDeep<StorageQueueService>();

  const accessoryRow = {
    id: 'a-1',
    name: 'red band',
    imgPath: 'accessories/red-band.png',
    createdAt: new Date('2026-01-15T10:00:00Z'),
    updatedAt: new Date('2026-01-15T10:00:00Z'),
    deletedAt: null,
  };

  beforeEach(() => {
    mockReset(prisma);
    mockReset(storageQueue);
    service = new AccessoryService(prisma, storageQueue);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('create', () => {
    const input: CreateAccessoryInput = {
      name: 'red band',
      imgPath: 'accessories/red-band.png',
    };

    it('creates an accessory with the given input', async () => {
      prisma.accessory.create.mockResolvedValue(accessoryRow);

      await expect(service.create(input)).resolves.toEqual(accessoryRow);

      expect(prisma.accessory.create).toHaveBeenCalledWith({ data: input });
    });
  });

  describe('findMany', () => {
    it('returns active accessories ordered by name', async () => {
      prisma.accessory.findMany.mockResolvedValue([accessoryRow]);

      await expect(service.findMany()).resolves.toEqual([accessoryRow]);

      expect(prisma.accessory.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        orderBy: { name: 'asc' },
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
  });

  describe('update', () => {
    const input: UpdateAccessoryInput = {
      id: 'a-1',
      name: 'red band',
      imgPath: 'accessories/red-band.png',
    };

    it('throws NotFoundException when the accessory does not exist', async () => {
      prisma.accessory.findUnique.mockResolvedValue(null);

      await expect(service.update(input)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.accessory.update).not.toHaveBeenCalled();
    });

    it('updates the accessory', async () => {
      prisma.accessory.findUnique.mockResolvedValue(accessoryRow);
      prisma.accessory.update.mockResolvedValue(accessoryRow);

      await expect(service.update(input)).resolves.toEqual(accessoryRow);

      expect(prisma.accessory.update).toHaveBeenCalledWith({
        where: { id: 'a-1', deletedAt: null },
        data: {
          name: 'red band',
          imgPath: 'accessories/red-band.png',
        },
      });
      expect(storageQueue.delete).not.toHaveBeenCalled();
    });

    it('deletes the previous image when it is replaced', async () => {
      prisma.accessory.findUnique.mockResolvedValue({
        ...accessoryRow,
        imgPath: 'accessories/old.png',
      });
      prisma.accessory.update.mockResolvedValue({
        ...accessoryRow,
        imgPath: 'accessories/new.png',
      });

      await service.update({ ...input, imgPath: 'accessories/new.png' });

      expect(storageQueue.delete).toHaveBeenCalledWith('accessories/old.png');
    });

    it('does not delete the image when it stays the same', async () => {
      prisma.accessory.findUnique.mockResolvedValue({
        ...accessoryRow,
        imgPath: 'accessories/same.png',
      });
      prisma.accessory.update.mockResolvedValue({
        ...accessoryRow,
        imgPath: 'accessories/same.png',
      });

      await service.update({ ...input, imgPath: 'accessories/same.png' });

      expect(storageQueue.delete).not.toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('soft-deletes the accessory by setting deletedAt', async () => {
      const deletedAt = new Date('2026-01-15T10:00:00Z');
      vi.useFakeTimers({ now: deletedAt });
      prisma.accessory.update.mockResolvedValue({
        ...accessoryRow,
        deletedAt,
      });

      await expect(service.delete('a-1')).resolves.toEqual({
        ...accessoryRow,
        deletedAt,
      });

      expect(prisma.accessory.update).toHaveBeenCalledWith({
        where: { id: 'a-1' },
        data: { deletedAt },
      });
      expect(storageQueue.delete).not.toHaveBeenCalled();
    });
  });
});
