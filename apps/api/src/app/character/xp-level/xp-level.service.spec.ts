import { BadRequestException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { PrismaService } from '../../prisma/prisma.service';
import { CreateXpLevelInput, UpdateXpLevelInput } from './xp-level.input';
import { XpLevelService } from './xp-level.service';

describe('XpLevelService', () => {
  let service: XpLevelService;

  const prisma = mockDeep<PrismaService>();

  const levelRow = (level: number, xpRequired: number) => ({
    level,
    xpRequired,
  });

  beforeEach(() => {
    mockReset(prisma);
    service = new XpLevelService(prisma);
  });

  describe('findMany', () => {
    it('returns all levels ordered by level ascending', async () => {
      const rows = [levelRow(1, 0), levelRow(2, 100), levelRow(3, 250)];
      prisma.xpLevel.findMany.mockResolvedValue(rows);

      await expect(service.findMany()).resolves.toEqual(rows);

      expect(prisma.xpLevel.findMany).toHaveBeenCalledWith({
        orderBy: { level: 'asc' },
      });
    });
  });

  describe('findById', () => {
    it('returns the level with the given number', async () => {
      prisma.xpLevel.findUnique.mockResolvedValue(levelRow(2, 100));

      await expect(service.findById(2)).resolves.toEqual(levelRow(2, 100));

      expect(prisma.xpLevel.findUnique).toHaveBeenCalledWith({
        where: { level: 2 },
      });
    });

    it('returns null when the level does not exist', async () => {
      prisma.xpLevel.findUnique.mockResolvedValue(null);

      await expect(service.findById(99)).resolves.toBeNull();
    });
  });

  describe('findByIdOrThrow', () => {
    it('returns the level with the given number', async () => {
      prisma.xpLevel.findUnique.mockResolvedValue(levelRow(2, 100));

      await expect(service.findByIdOrThrow(2)).resolves.toEqual(
        levelRow(2, 100),
      );
    });

    it('throws NotFoundException when the level does not exist', async () => {
      prisma.xpLevel.findUnique.mockResolvedValue(null);

      await expect(service.findByIdOrThrow(99)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('create', () => {
    it('creates the first level as level 1 when the table is empty', async () => {
      const input: CreateXpLevelInput = { xpRequired: 0 };
      const created = levelRow(1, 0);

      prisma.xpLevel.findFirst.mockResolvedValue(null);
      prisma.xpLevel.create.mockResolvedValue(created);

      await expect(service.create(input)).resolves.toEqual(created);

      expect(prisma.xpLevel.findFirst).toHaveBeenCalledWith({
        orderBy: { level: 'desc' },
      });
      expect(prisma.xpLevel.create).toHaveBeenCalledWith({
        data: { level: 1, xpRequired: 0 },
      });
    });

    it('creates the next level with a threshold greater than the previous one', async () => {
      const input: CreateXpLevelInput = { xpRequired: 250 };
      const created = levelRow(3, 250);

      prisma.xpLevel.findFirst.mockResolvedValue(levelRow(2, 100));
      prisma.xpLevel.create.mockResolvedValue(created);

      await expect(service.create(input)).resolves.toEqual(created);

      expect(prisma.xpLevel.create).toHaveBeenCalledWith({
        data: { level: 3, xpRequired: 250 },
      });
    });

    it('throws BadRequestException when the threshold is not greater than the previous one', async () => {
      prisma.xpLevel.findFirst.mockResolvedValue(levelRow(2, 100));

      await expect(service.create({ xpRequired: 100 })).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(prisma.xpLevel.create).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    const target = levelRow(2, 100);
    const prev = levelRow(1, 0);
    const next = levelRow(3, 250);

    it('throws NotFoundException when the target level does not exist', async () => {
      prisma.xpLevel.findUnique.mockResolvedValue(null);

      await expect(
        service.update({ level: 99, xpRequired: 100 }),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(prisma.xpLevel.update).not.toHaveBeenCalled();
    });

    it('updates a level when its threshold stays between prev and next', async () => {
      const input: UpdateXpLevelInput = { level: 2, xpRequired: 150 };
      const updated = levelRow(2, 150);

      prisma.xpLevel.findUnique
        .mockResolvedValueOnce(target)
        .mockResolvedValueOnce(prev)
        .mockResolvedValueOnce(next);
      prisma.xpLevel.update.mockResolvedValue(updated);

      await expect(service.update(input)).resolves.toEqual(updated);

      expect(prisma.xpLevel.update).toHaveBeenCalledWith({
        where: { level: 2 },
        data: { xpRequired: 150 },
      });
    });

    it('accepts a threshold without a next level (last level)', async () => {
      const input: UpdateXpLevelInput = { level: 3, xpRequired: 400 };

      prisma.xpLevel.findUnique
        .mockResolvedValueOnce(next)
        .mockResolvedValueOnce(prev)
        .mockResolvedValueOnce(null);
      prisma.xpLevel.update.mockResolvedValue(levelRow(3, 400));

      await expect(service.update(input)).resolves.toEqual(levelRow(3, 400));
    });

    it('accepts a threshold without a previous level (first level)', async () => {
      const input: UpdateXpLevelInput = { level: 1, xpRequired: 50 };

      prisma.xpLevel.findUnique
        .mockResolvedValueOnce(prev)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(target);
      prisma.xpLevel.update.mockResolvedValue(levelRow(1, 50));

      await expect(service.update(input)).resolves.toEqual(levelRow(1, 50));
    });

    it('throws BadRequestException when the threshold is not greater than the previous one', async () => {
      prisma.xpLevel.findUnique
        .mockResolvedValueOnce(target)
        .mockResolvedValueOnce(prev)
        .mockResolvedValueOnce(next);

      await expect(
        service.update({ level: 2, xpRequired: 0 }),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(prisma.xpLevel.update).not.toHaveBeenCalled();
    });

    it('throws BadRequestException when the threshold is not less than the next one', async () => {
      prisma.xpLevel.findUnique
        .mockResolvedValueOnce(target)
        .mockResolvedValueOnce(prev)
        .mockResolvedValueOnce(next);

      await expect(
        service.update({ level: 2, xpRequired: 250 }),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(prisma.xpLevel.update).not.toHaveBeenCalled();
    });
  });

  describe('deleteLast', () => {
    it('throws BadRequestException when the table is empty', async () => {
      prisma.xpLevel.findFirst.mockResolvedValue(null);

      await expect(service.deleteLast()).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(prisma.xpLevel.delete).not.toHaveBeenCalled();
    });

    it('throws BadRequestException when only level 1 remains', async () => {
      prisma.xpLevel.findFirst.mockResolvedValue(levelRow(1, 0));

      await expect(service.deleteLast()).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(prisma.xpLevel.delete).not.toHaveBeenCalled();
    });

    it('deletes and returns the last level', async () => {
      const last = levelRow(3, 250);
      prisma.xpLevel.findFirst.mockResolvedValue(last);
      prisma.xpLevel.delete.mockResolvedValue(last);

      await expect(service.deleteLast()).resolves.toEqual(last);

      expect(prisma.xpLevel.delete).toHaveBeenCalledWith({
        where: { level: 3 },
      });
    });
  });

  describe('computeProgress', () => {
    const levels = [
      levelRow(1, 0),
      levelRow(2, 100),
      levelRow(3, 300),
      levelRow(4, 500),
    ];

    it('maps xp to the highest reached level with its thresholds', async () => {
      prisma.xpLevel.findMany.mockResolvedValue(levels);

      await expect(service.computeProgress(150)).resolves.toEqual({
        level: 2,
        nextLevelXp: 300,
      });

      expect(prisma.xpLevel.findMany).toHaveBeenCalledWith({
        orderBy: { level: 'asc' },
      });
    });

    it('returns level 1 with the first threshold when there is no xp', async () => {
      prisma.xpLevel.findMany.mockResolvedValue(levels);

      await expect(service.computeProgress(0)).resolves.toEqual({
        level: 1,
        nextLevelXp: 100,
      });
    });

    it('returns null nextLevelXp when the max level is reached', async () => {
      prisma.xpLevel.findMany.mockResolvedValue(levels);

      await expect(service.computeProgress(830)).resolves.toEqual({
        level: 4,
        nextLevelXp: null,
      });
    });

    it('falls back to level 1 when the xp_levels table is empty', async () => {
      prisma.xpLevel.findMany.mockResolvedValue([]);

      await expect(service.computeProgress(250)).resolves.toEqual({
        level: 1,
        nextLevelXp: null,
      });
    });
  });
});
