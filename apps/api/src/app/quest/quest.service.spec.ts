import { NotFoundException } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { AuditLogService } from '../audit/audit-log.service';
import { mockCacheService } from '../cache/cache.testing';
import {
  registerCacheService,
  resetCacheService,
} from '../cache/cache.registry';
import type { Prisma } from '../prisma/generated/client';
import { AuditEntity, QuestGoal, QuestType } from '../prisma/generated/enums';
import { PrismaService } from '../prisma/prisma.service';
import { CreateQuestInput, UpdateQuestInput } from './quest.input';
import { QuestService } from './quest.service';

describe('QuestService', () => {
  let service: QuestService;

  const prisma = mockDeep<PrismaService>();
  const tx = mockDeep<Prisma.TransactionClient>();
  const auditLogService = mockDeep<AuditLogService>();
  const cache = mockCacheService();

  const adminId = 'admin-1';

  const questRow = {
    id: 'q-1',
    title: 'Morning Workout',
    slug: 'morning-workout',
    description: 'Complete a morning workout',
    type: QuestType.daily,
    goal: QuestGoal.workout_count,
    targetValue: 1,
    xpReward: 50,
    workoutPlanId: null,
    exerciseId: null,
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

    service = new QuestService(prisma, auditLogService);
  });

  afterEach(() => {
    resetCacheService();
    vi.useRealTimers();
  });

  describe('create', () => {
    const input: CreateQuestInput = {
      title: 'Morning Workout',
      description: 'Complete a morning workout',
      type: QuestType.daily,
      goal: QuestGoal.workout_count,
      targetValue: 1,
      xpReward: 50,
      workoutPlanId: null,
    };

    it('creates a quest with a generated slug', async () => {
      tx.quest.create.mockResolvedValue(questRow);

      await expect(service.create(input, adminId)).resolves.toEqual(questRow);

      expect(tx.quest.create).toHaveBeenCalledWith({
        data: { ...input, slug: 'morning-workout' },
      });
    });

    it('audits the created quest in the same transaction', async () => {
      tx.quest.create.mockResolvedValue(questRow);

      await service.create(input, adminId);

      expect(auditLogService.logCreate).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.quest,
          entityId: questRow.id,
          after: questRow,
        },
        tx,
      );
    });

    it('propagates database errors without auditing', async () => {
      const dbError = new Error('database is down');
      tx.quest.create.mockRejectedValue(dbError);

      await expect(service.create(input, adminId)).rejects.toBe(dbError);

      expect(auditLogService.logCreate).not.toHaveBeenCalled();
    });
  });

  describe('findPaginated', () => {
    it('returns the requested page of active quests ordered by createdAt', async () => {
      prisma.quest.findMany.mockResolvedValue([questRow]);
      prisma.quest.count.mockResolvedValue(42);

      await expect(
        service.findPaginated({ page: 2, limit: 20 }),
      ).resolves.toEqual({
        items: [questRow],
        pagination: {
          page: 2,
          limit: 20,
          totalCount: 42,
          totalPages: 3,
        },
      });

      expect(prisma.quest.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        skip: 20,
        take: 20,
        orderBy: { createdAt: 'desc' },
      });
      expect(prisma.quest.count).toHaveBeenCalledWith({
        where: { deletedAt: null },
      });
    });

    it('returns zero total pages when there are no quests', async () => {
      prisma.quest.findMany.mockResolvedValue([]);
      prisma.quest.count.mockResolvedValue(0);

      await expect(
        service.findPaginated({ page: 1, limit: 20 }),
      ).resolves.toEqual({
        items: [],
        pagination: {
          page: 1,
          limit: 20,
          totalCount: 0,
          totalPages: 0,
        },
      });
    });
  });

  describe('findPool', () => {
    it('returns the non-deleted quests of the given types', async () => {
      prisma.quest.findMany.mockResolvedValue([questRow]);

      await expect(
        service.findPool({ types: [QuestType.daily] }),
      ).resolves.toEqual([questRow]);

      expect(prisma.quest.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null, type: { in: [QuestType.daily] } },
      });
    });

    it('excludes the quest ids that are already in use', async () => {
      prisma.quest.findMany.mockResolvedValue([questRow]);

      await service.findPool({
        types: [QuestType.daily, QuestType.weekly],
        excludeIds: ['q-1', 'q-2'],
      });

      expect(prisma.quest.findMany).toHaveBeenCalledWith({
        where: {
          deletedAt: null,
          type: { in: [QuestType.daily, QuestType.weekly] },
          id: { notIn: ['q-1', 'q-2'] },
        },
      });
    });

    it('omits the exclusion filter when nothing is in use', async () => {
      prisma.quest.findMany.mockResolvedValue([questRow]);

      await service.findPool({ types: [QuestType.daily], excludeIds: [] });

      expect(prisma.quest.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null, type: { in: [QuestType.daily] } },
      });
    });
  });

  describe('findByIdOrThrow', () => {
    it('returns the quest with the given id', async () => {
      prisma.quest.findUnique.mockResolvedValue(questRow);

      await expect(service.findByIdOrThrow('q-1')).resolves.toEqual(questRow);

      expect(prisma.quest.findUnique).toHaveBeenCalledWith({
        where: { id: 'q-1', deletedAt: null },
      });
    });

    it('throws NotFoundException when the quest does not exist', async () => {
      prisma.quest.findUnique.mockResolvedValue(null);

      await expect(service.findByIdOrThrow('q-1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('findOneBySlug', () => {
    it('resolves the slug to an id and returns the quest', async () => {
      prisma.quest.findUnique.mockResolvedValue(questRow);

      await expect(service.findOneBySlug('morning-workout')).resolves.toEqual(
        questRow,
      );

      expect(prisma.quest.findUnique).toHaveBeenNthCalledWith(1, {
        where: { slug: 'morning-workout', deletedAt: null },
        select: { id: true },
      });
      expect(prisma.quest.findUnique).toHaveBeenNthCalledWith(2, {
        where: { id: 'q-1', deletedAt: null },
      });
    });

    it('throws NotFoundException when the quest does not exist', async () => {
      prisma.quest.findUnique.mockResolvedValue(null);

      await expect(
        service.findOneBySlug('missing-quest'),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('update', () => {
    const input: UpdateQuestInput = {
      id: 'q-1',
      title: 'Evening Workout',
      description: 'Complete an evening workout',
      type: QuestType.daily,
      goal: QuestGoal.workout_count,
      targetValue: 1,
      xpReward: 75,
      workoutPlanId: null,
    };

    it('throws NotFoundException when the quest does not exist', async () => {
      prisma.quest.findUnique.mockResolvedValue(null);

      await expect(service.update(input, adminId)).rejects.toBeInstanceOf(
        NotFoundException,
      );

      expect(tx.quest.update).not.toHaveBeenCalled();
      expect(auditLogService.logUpdate).not.toHaveBeenCalled();
    });

    it('updates the quest', async () => {
      prisma.quest.findUnique.mockResolvedValue(questRow);
      tx.quest.update.mockResolvedValue({ ...questRow, ...input });

      await expect(service.update(input, adminId)).resolves.toEqual({
        ...questRow,
        ...input,
      });

      expect(tx.quest.update).toHaveBeenCalledWith({
        where: { id: 'q-1', deletedAt: null },
        data: {
          title: 'Evening Workout',
          slug: 'evening-workout',
          description: 'Complete an evening workout',
          type: QuestType.daily,
          goal: QuestGoal.workout_count,
          targetValue: 1,
          xpReward: 75,
          workoutPlanId: null,
        },
      });
    });

    it('audits the update with before and after states', async () => {
      const updatedQuest = { ...questRow, ...input, slug: 'evening-workout' };
      prisma.quest.findUnique.mockResolvedValue(questRow);
      tx.quest.update.mockResolvedValue(updatedQuest);

      await service.update(input, adminId);

      expect(auditLogService.logUpdate).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.quest,
          entityId: 'q-1',
          before: questRow,
          after: updatedQuest,
        },
        tx,
      );
    });
  });

  describe('delete', () => {
    it('soft-deletes the quest by setting deletedAt', async () => {
      const deletedAt = new Date('2026-01-15T10:00:00Z');
      vi.useFakeTimers({ now: deletedAt });
      prisma.quest.findUnique.mockResolvedValue(questRow);
      tx.quest.update.mockResolvedValue({ ...questRow, deletedAt });

      await expect(service.delete('q-1', adminId)).resolves.toEqual({
        ...questRow,
        deletedAt,
      });

      expect(tx.quest.update).toHaveBeenCalledWith({
        where: { id: 'q-1', deletedAt: null },
        data: { deletedAt },
      });
    });

    it('audits the deleted quest with the previous state', async () => {
      const deletedAt = new Date('2026-01-15T10:00:00Z');
      vi.useFakeTimers({ now: deletedAt });
      prisma.quest.findUnique.mockResolvedValue(questRow);
      tx.quest.update.mockResolvedValue({ ...questRow, deletedAt });

      await service.delete('q-1', adminId);

      expect(auditLogService.logDelete).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.quest,
          entityId: 'q-1',
          before: questRow,
        },
        tx,
      );
    });

    it('throws NotFoundException when the quest does not exist', async () => {
      prisma.quest.findUnique.mockResolvedValue(null);

      await expect(service.delete('q-1', adminId)).rejects.toBeInstanceOf(
        NotFoundException,
      );

      expect(tx.quest.update).not.toHaveBeenCalled();
      expect(auditLogService.logDelete).not.toHaveBeenCalled();
    });
  });
});
