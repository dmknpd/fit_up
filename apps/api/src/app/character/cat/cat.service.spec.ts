import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { PrismaService } from '../../prisma/prisma.service';
import type { StorageService } from '../../storage/storage.service';
import { CreateCatInput, UpdateCatInput } from './cat.input';
import { CatService } from './cat.service';

describe('CatService', () => {
  let service: CatService;

  const prisma = mockDeep<PrismaService>();
  const storage = mockDeep<StorageService>();

  const catRow = {
    id: 'c-1',
    name: 'theodore',
    imgPath: 'cats/theodore.png',
    createdAt: new Date('2026-01-15T10:00:00Z'),
    updatedAt: new Date('2026-01-15T10:00:00Z'),
    deletedAt: null,
  };

  beforeEach(() => {
    mockReset(prisma);
    mockReset(storage);
    service = new CatService(prisma, storage);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('create', () => {
    const input: CreateCatInput = {
      name: 'theodore',
      imgPath: 'cats/theodore.png',
    };

    it('creates a cat with the given input', async () => {
      prisma.cat.create.mockResolvedValue(catRow);

      await expect(service.create(input)).resolves.toEqual(catRow);

      expect(prisma.cat.create).toHaveBeenCalledWith({ data: input });
    });
  });

  describe('findMany', () => {
    it('returns active cats ordered by name', async () => {
      prisma.cat.findMany.mockResolvedValue([catRow]);

      await expect(service.findMany()).resolves.toEqual([catRow]);

      expect(prisma.cat.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        orderBy: { name: 'asc' },
      });
    });
  });

  describe('findById', () => {
    it('returns the cat with the given id', async () => {
      prisma.cat.findUnique.mockResolvedValue(catRow);

      await expect(service.findById('c-1')).resolves.toEqual(catRow);

      expect(prisma.cat.findUnique).toHaveBeenCalledWith({
        where: { id: 'c-1', deletedAt: null },
      });
    });

    it('returns null when the cat does not exist', async () => {
      prisma.cat.findUnique.mockResolvedValue(null);

      await expect(service.findById('c-1')).resolves.toBeNull();
    });
  });

  describe('update', () => {
    const input: UpdateCatInput = {
      id: 'c-1',
      name: 'theodore',
      imgPath: 'cats/theodore.png',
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
        data: { name: 'theodore', imgPath: 'cats/theodore.png' },
      });
      expect(storage.removeFile).not.toHaveBeenCalled();
    });

    it('removes the previous image when it is replaced', async () => {
      prisma.cat.findUnique.mockResolvedValue({
        ...catRow,
        imgPath: 'cats/old.png',
      });
      prisma.cat.update.mockResolvedValue({
        ...catRow,
        imgPath: 'cats/new.png',
      });

      await service.update({ ...input, imgPath: 'cats/new.png' });

      expect(storage.removeFile).toHaveBeenCalledWith('cats/old.png');
    });

    it('does not remove the image when it stays the same', async () => {
      prisma.cat.findUnique.mockResolvedValue({
        ...catRow,
        imgPath: 'cats/same.png',
      });
      prisma.cat.update.mockResolvedValue({
        ...catRow,
        imgPath: 'cats/same.png',
      });

      await service.update({ ...input, imgPath: 'cats/same.png' });

      expect(storage.removeFile).not.toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('soft-deletes the cat by setting deletedAt', async () => {
      const deletedAt = new Date('2026-01-15T10:00:00Z');
      vi.useFakeTimers({ now: deletedAt });
      prisma.cat.update.mockResolvedValue({ ...catRow, deletedAt });

      await expect(service.delete('c-1')).resolves.toEqual({
        ...catRow,
        deletedAt,
      });

      expect(prisma.cat.update).toHaveBeenCalledWith({
        where: { id: 'c-1' },
        data: { deletedAt },
      });
      expect(storage.removeFile).not.toHaveBeenCalled();
    });
  });
});
