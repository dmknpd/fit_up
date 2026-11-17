import { BadRequestException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { AuditLogService } from '../../audit/audit-log.service';
import type { Prisma } from '../../prisma/generated/client';
import { AuditEntity } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateXpLevelInput, UpdateXpLevelInput } from './xp-level.input';
import { XpLevelService } from './xp-level.service';

describe('XpLevelService', () => {
  let service: XpLevelService;

  const prisma = mockDeep<PrismaService>();
  const tx = mockDeep<Prisma.TransactionClient>();
  const auditLogService = mockDeep<AuditLogService>();

  const adminId = 'admin-1';

  const levelRow = (level: number, xpRequired: number) => ({
    level,
    xpRequired,
  });

  beforeEach(() => {
    mockReset(prisma);
    mockReset(tx);
    mockReset(auditLogService);

    prisma.$transaction.mockImplementation((fn) =>
      (fn as (client: Prisma.TransactionClient) => Promise<unknown>)(tx),
    );

    service = new XpLevelService(prisma, auditLogService);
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
      tx.xpLevel.create.mockResolvedValue(created);

      await expect(service.create(input, adminId)).resolves.toEqual(created);

      expect(prisma.xpLevel.findFirst).toHaveBeenCalledWith({
        orderBy: { level: 'desc' },
      });
      expect(tx.xpLevel.create).toHaveBeenCalledWith({
        data: { level: 1, xpRequired: 0 },
      });
    });

    it('creates the next level with a threshold greater than the previous one', async () => {
      const input: CreateXpLevelInput = { xpRequired: 250 };
      const created = levelRow(3, 250);

      prisma.xpLevel.findFirst.mockResolvedValue(levelRow(2, 100));
      tx.xpLevel.create.mockResolvedValue(created);

      await expect(service.create(input, adminId)).resolves.toEqual(created);

      expect(tx.xpLevel.create).toHaveBeenCalledWith({
        data: { level: 3, xpRequired: 250 },
      });
    });

    it('audits the created level in the same transaction', async () => {
      const created = levelRow(2, 100);

      prisma.xpLevel.findFirst.mockResolvedValue(levelRow(1, 0));
      tx.xpLevel.create.mockResolvedValue(created);

      await service.create({ xpRequired: 100 }, adminId);

      expect(auditLogService.logCreate).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.xp_level,
          entityId: '2',
          after: created,
        },
        tx,
      );
    });

    it('throws BadRequestException when the threshold is not greater than the previous one', async () => {
      prisma.xpLevel.findFirst.mockResolvedValue(levelRow(2, 100));

      await expect(
        service.create({ xpRequired: 100 }, adminId),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(tx.xpLevel.create).not.toHaveBeenCalled();
      expect(auditLogService.logCreate).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    const target = levelRow(2, 100);
    const prev = levelRow(1, 0);
    const next = levelRow(3, 250);

    it('throws NotFoundException when the target level does not exist', async () => {
      prisma.xpLevel.findUnique.mockResolvedValue(null);

      await expect(
        service.update({ level: 99, xpRequired: 100 }, adminId),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(tx.xpLevel.update).not.toHaveBeenCalled();
    });

    it('updates a level when its threshold stays between prev and next', async () => {
      const input: UpdateXpLevelInput = { level: 2, xpRequired: 150 };
      const updated = levelRow(2, 150);

      prisma.xpLevel.findUnique
        .mockResolvedValueOnce(target)
        .mockResolvedValueOnce(prev)
        .mockResolvedValueOnce(next);
      tx.xpLevel.update.mockResolvedValue(updated);

      await expect(service.update(input, adminId)).resolves.toEqual(updated);

      expect(tx.xpLevel.update).toHaveBeenCalledWith({
        where: { level: 2 },
        data: { xpRequired: 150 },
      });
    });

    it('audits the update with the previous snapshot in the same transaction', async () => {
      const updated = levelRow(2, 150);

      prisma.xpLevel.findUnique
        .mockResolvedValueOnce(target)
        .mockResolvedValueOnce(prev)
        .mockResolvedValueOnce(next);
      tx.xpLevel.update.mockResolvedValue(updated);

      await service.update({ level: 2, xpRequired: 150 }, adminId);

      expect(auditLogService.logUpdate).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.xp_level,
          entityId: '2',
          before: target,
          after: updated,
        },
        tx,
      );
    });

    it('accepts a threshold without a next level (last level)', async () => {
      const input: UpdateXpLevelInput = { level: 3, xpRequired: 400 };

      prisma.xpLevel.findUnique
        .mockResolvedValueOnce(next)
        .mockResolvedValueOnce(prev)
        .mockResolvedValueOnce(null);
      tx.xpLevel.update.mockResolvedValue(levelRow(3, 400));

      await expect(service.update(input, adminId)).resolves.toEqual(
        levelRow(3, 400),
      );
    });

    it('accepts a threshold without a previous level (first level)', async () => {
      const input: UpdateXpLevelInput = { level: 1, xpRequired: 50 };

      prisma.xpLevel.findUnique
        .mockResolvedValueOnce(prev)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(target);
      tx.xpLevel.update.mockResolvedValue(levelRow(1, 50));

      await expect(service.update(input, adminId)).resolves.toEqual(
        levelRow(1, 50),
      );
    });

    it('throws BadRequestException when the threshold is not greater than the previous one', async () => {
      prisma.xpLevel.findUnique
        .mockResolvedValueOnce(target)
        .mockResolvedValueOnce(prev)
        .mockResolvedValueOnce(next);

      await expect(
        service.update({ level: 2, xpRequired: 0 }, adminId),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(tx.xpLevel.update).not.toHaveBeenCalled();
      expect(auditLogService.logUpdate).not.toHaveBeenCalled();
    });

    it('throws BadRequestException when the threshold is not less than the next one', async () => {
      prisma.xpLevel.findUnique
        .mockResolvedValueOnce(target)
        .mockResolvedValueOnce(prev)
        .mockResolvedValueOnce(next);

      await expect(
        service.update({ level: 2, xpRequired: 250 }, adminId),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(tx.xpLevel.update).not.toHaveBeenCalled();
    });
  });

  describe('deleteLast', () => {
    it('throws BadRequestException when the table is empty', async () => {
      prisma.xpLevel.findFirst.mockResolvedValue(null);

      await expect(service.deleteLast(adminId)).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(tx.xpLevel.delete).not.toHaveBeenCalled();
    });

    it('throws BadRequestException when only level 1 remains', async () => {
      prisma.xpLevel.findFirst.mockResolvedValue(levelRow(1, 0));

      await expect(service.deleteLast(adminId)).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(tx.xpLevel.delete).not.toHaveBeenCalled();
    });

    it('deletes and returns the last level', async () => {
      const last = levelRow(3, 250);
      prisma.xpLevel.findFirst.mockResolvedValue(last);
      tx.xpLevel.delete.mockResolvedValue(last);

      await expect(service.deleteLast(adminId)).resolves.toEqual(last);

      expect(tx.xpLevel.delete).toHaveBeenCalledWith({
        where: { level: 3 },
      });
    });

    it('audits the deleted snapshot in the same transaction', async () => {
      const last = levelRow(3, 250);
      prisma.xpLevel.findFirst.mockResolvedValue(last);
      tx.xpLevel.delete.mockResolvedValue(last);

      await service.deleteLast(adminId);

      expect(auditLogService.logDelete).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.xp_level,
          entityId: '3',
          before: last,
        },
        tx,
      );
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
