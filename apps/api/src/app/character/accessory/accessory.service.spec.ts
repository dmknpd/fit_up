import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { PrismaService } from '../../prisma/prisma.service';
import type { StorageService } from '../../storage/storage.service';
import { CreateAccessoryInput, UpdateAccessoryInput } from './accessory.input';
import { AccessoryService } from './accessory.service';

describe('AccessoryService', () => {
  let service: AccessoryService;

  const prisma = mockDeep<PrismaService>();
  const storage = mockDeep<StorageService>();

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
    mockReset(storage);
    service = new AccessoryService(prisma, storage);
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

  describe('findById', () => {
    it('returns the accessory with the given id', async () => {
      prisma.accessory.findUnique.mockResolvedValue(accessoryRow);

      await expect(service.findById('a-1')).resolves.toEqual(accessoryRow);

      expect(prisma.accessory.findUnique).toHaveBeenCalledWith({
        where: { id: 'a-1', deletedAt: null },
      });
    });

    it('returns null when the accessory does not exist', async () => {
      prisma.accessory.findUnique.mockResolvedValue(null);

      await expect(service.findById('a-1')).resolves.toBeNull();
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
      expect(storage.removeFile).not.toHaveBeenCalled();
    });

    it('removes the previous image when it is replaced', async () => {
      prisma.accessory.findUnique.mockResolvedValue({
        ...accessoryRow,
        imgPath: 'accessories/old.png',
      });
      prisma.accessory.update.mockResolvedValue({
        ...accessoryRow,
        imgPath: 'accessories/new.png',
      });

      await service.update({ ...input, imgPath: 'accessories/new.png' });

      expect(storage.removeFile).toHaveBeenCalledWith('accessories/old.png');
    });

    it('does not remove the image when it stays the same', async () => {
      prisma.accessory.findUnique.mockResolvedValue({
        ...accessoryRow,
        imgPath: 'accessories/same.png',
      });
      prisma.accessory.update.mockResolvedValue({
        ...accessoryRow,
        imgPath: 'accessories/same.png',
      });

      await service.update({ ...input, imgPath: 'accessories/same.png' });

      expect(storage.removeFile).not.toHaveBeenCalled();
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
      expect(storage.removeFile).not.toHaveBeenCalled();
    });
  });
});
