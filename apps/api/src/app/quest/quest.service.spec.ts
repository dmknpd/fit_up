import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { QuestGoal, QuestType } from '../prisma/generated/enums';
import { PrismaService } from '../prisma/prisma.service';
import { CreateQuestInput, UpdateQuestInput } from './quest.input';
import { QuestService } from './quest.service';

describe('QuestService', () => {
  let service: QuestService;

  const prisma = mockDeep<PrismaService>();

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
    service = new QuestService(prisma);
  });

  afterEach(() => {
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
      prisma.quest.create.mockResolvedValue(questRow);

      await expect(service.create(input)).resolves.toEqual(questRow);

      expect(prisma.quest.create).toHaveBeenCalledWith({
        data: { ...input, slug: 'morning-workout' },
      });
    });
  });

  describe('findMany', () => {
    it('returns active quests ordered by title', async () => {
      prisma.quest.findMany.mockResolvedValue([questRow]);

      await expect(service.findMany()).resolves.toEqual([questRow]);

      expect(prisma.quest.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        orderBy: { title: 'asc' },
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

  describe('findById', () => {
    it('returns the quest with the given id', async () => {
      prisma.quest.findUnique.mockResolvedValue(questRow);

      await expect(service.findById('q-1')).resolves.toEqual(questRow);

      expect(prisma.quest.findUnique).toHaveBeenCalledWith({
        where: { id: 'q-1', deletedAt: null },
      });
    });

    it('returns null when the quest does not exist', async () => {
      prisma.quest.findUnique.mockResolvedValue(null);

      await expect(service.findById('q-1')).resolves.toBeNull();
    });
  });

  describe('findByIdOrThrow', () => {
    it('returns the quest with the given id', async () => {
      prisma.quest.findUnique.mockResolvedValue(questRow);

      await expect(service.findByIdOrThrow('q-1')).resolves.toEqual(questRow);
    });

    it('throws NotFoundException when the quest does not exist', async () => {
      prisma.quest.findUnique.mockResolvedValue(null);

      await expect(service.findByIdOrThrow('q-1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('findOneBySlug', () => {
    it('returns the quest with the given slug', async () => {
      prisma.quest.findUnique.mockResolvedValue(questRow);

      await expect(service.findOneBySlug('morning-workout')).resolves.toEqual(
        questRow,
      );

      expect(prisma.quest.findUnique).toHaveBeenCalledWith({
        where: { slug: 'morning-workout', deletedAt: null },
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

      await expect(service.update(input)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.quest.update).not.toHaveBeenCalled();
    });

    it('updates the quest', async () => {
      prisma.quest.findUnique.mockResolvedValue(questRow);
      prisma.quest.update.mockResolvedValue({ ...questRow, ...input });

      await expect(service.update(input)).resolves.toEqual({
        ...questRow,
        ...input,
      });

      expect(prisma.quest.update).toHaveBeenCalledWith({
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
  });

  describe('delete', () => {
    it('soft-deletes the quest by setting deletedAt', async () => {
      const deletedAt = new Date('2026-01-15T10:00:00Z');
      vi.useFakeTimers({ now: deletedAt });
      prisma.quest.update.mockResolvedValue({ ...questRow, deletedAt });

      await expect(service.delete('q-1')).resolves.toEqual({
        ...questRow,
        deletedAt,
      });

      expect(prisma.quest.update).toHaveBeenCalledWith({
        where: { id: 'q-1' },
        data: { deletedAt },
      });
    });
  });
});
