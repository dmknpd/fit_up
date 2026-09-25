import { endOfDay, endOfWeek, startOfDay } from 'date-fns';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { Prisma, type Quest } from '../../prisma/generated/client';
import {
  QuestGoal,
  QuestType,
  WorkoutSessionStatus,
} from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { QuestSlotService } from '../quest-slot/quest-slot.service';
import { UserQuestService, userQuestSelect } from './user-quest.service';

describe('UserQuestService', () => {
  let service: UserQuestService;

  const prisma = mockDeep<PrismaService>();
  const questSlotService = mockDeep<QuestSlotService>();

  const now = new Date('2026-01-15T10:00:00Z');

  const dailySlot = {
    id: 'slot-1',
    type: QuestType.daily,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    deletedAt: null,
  };

  const weeklySlot = {
    ...dailySlot,
    id: 'slot-2',
    type: QuestType.weekly,
  };

  const quest: Quest = {
    id: 'q-1',
    title: 'Morning Workout',
    slug: 'morning-workout',
    description: null,
    type: QuestType.daily,
    goal: QuestGoal.workout_count,
    targetValue: 1,
    xpReward: 50,
    workoutPlanId: null,
    exerciseId: null,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    deletedAt: null,
  };

  const planQuest = {
    ...quest,
    id: 'q-plan',
    goal: QuestGoal.workout_plan_count,
    workoutPlanId: 'plan-1',
  };

  const exerciseQuest = {
    ...quest,
    id: 'q-exercise',
    goal: QuestGoal.exercise_count,
    targetValue: 2,
  };

  const exerciseSetQuest = {
    ...quest,
    id: 'q-sets',
    goal: QuestGoal.exercise_sets_count,
    targetValue: 3,
    exerciseId: 'e-1',
  };

  const exerciseDurationQuest = {
    ...quest,
    id: 'q-duration',
    goal: QuestGoal.exercise_duration_count,
    targetValue: 120,
    exerciseId: 'e-1',
  };

  const userQuestRow = {
    id: 'uq-1',
    userId: 'u-1',
    questId: 'q-1',
    slotId: 'slot-1',
    assignedAt: now,
    expiresAt: endOfDay(now),
    completedAt: null,
    xpAwarded: 0,
  };

  /** A user quest as findActive returns it - with the joined quest relation */
  const userQuestWithQuest = (
    overrides: {
      questId?: string;
      slotId?: string;
      completedAt?: Date | null;
      quest?: Partial<Quest>;
    } = {},
  ) => ({
    ...userQuestRow,
    ...overrides,
    quest: {
      ...quest,
      id: overrides.questId ?? userQuestRow.questId,
      ...overrides.quest,
    },
  });

  const p2002 = new Prisma.PrismaClientKnownRequestError(
    'Unique constraint failed',
    { code: 'P2002', clientVersion: '7.9.1' },
  );

  beforeEach(() => {
    mockReset(prisma);
    mockReset(questSlotService);
    service = new UserQuestService(prisma, questSlotService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('refillQuestSlots', () => {
    it('assigns a random quest to an empty slot with end-of-day expiry for daily', async () => {
      vi.useFakeTimers({ now });
      questSlotService.findMany.mockResolvedValue([dailySlot]);
      prisma.userQuest.findMany.mockResolvedValue([]);
      prisma.quest.findMany.mockResolvedValue([quest]);
      prisma.userQuest.create.mockResolvedValue(userQuestRow);

      await service.refillQuestSlots('u-1');

      expect(prisma.userQuest.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          questId: 'q-1',
          slotId: 'slot-1',
          expiresAt: endOfDay(now),
        },
      });
    });

    it('uses end-of-week (Sunday) expiry for weekly slots', async () => {
      vi.useFakeTimers({ now });
      questSlotService.findMany.mockResolvedValue([weeklySlot]);
      prisma.userQuest.findMany.mockResolvedValue([]);
      prisma.quest.findMany.mockResolvedValue([
        { ...quest, type: QuestType.weekly },
      ]);
      prisma.userQuest.create.mockResolvedValue(userQuestRow);

      await service.refillQuestSlots('u-1');

      expect(prisma.userQuest.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          questId: 'q-1',
          slotId: 'slot-2',
          expiresAt: endOfWeek(now, { weekStartsOn: 1 }),
        },
      });
    });

    it('skips a slot that already has an active quest', async () => {
      questSlotService.findMany.mockResolvedValue([dailySlot]);
      prisma.userQuest.findMany.mockResolvedValue([
        { ...userQuestRow, questId: 'q-1', slotId: 'slot-1' },
      ]);
      prisma.quest.findMany.mockResolvedValue([quest]);

      await service.refillQuestSlots('u-1');

      expect(prisma.userQuest.create).not.toHaveBeenCalled();
    });

    it('deletes expired uncompleted quests of the user before refilling', async () => {
      vi.useFakeTimers({ now });
      questSlotService.findMany.mockResolvedValue([dailySlot]);
      prisma.userQuest.findMany.mockResolvedValue([]);
      prisma.quest.findMany.mockResolvedValue([quest]);
      prisma.userQuest.create.mockResolvedValue(userQuestRow);

      await service.refillQuestSlots('u-1');

      expect(prisma.userQuest.deleteMany).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          completedAt: null,
          expiresAt: { lt: startOfDay(now) },
        },
      });
    });

    it('excludes quests already used in the current period from the pool query', async () => {
      vi.useFakeTimers({ now });
      questSlotService.findMany.mockResolvedValue([dailySlot]);
      prisma.userQuest.findMany.mockResolvedValue([
        userQuestWithQuest({ questId: 'q-active', slotId: 'slot-other' }),
      ] as never);
      prisma.quest.findMany.mockResolvedValue([quest]);
      prisma.userQuest.create.mockResolvedValue(userQuestRow);

      await service.refillQuestSlots('u-1');

      expect(prisma.quest.findMany).toHaveBeenCalledWith({
        where: {
          deletedAt: null,
          type: { in: [QuestType.daily] },
          id: { notIn: ['q-active'] },
        },
      });
      expect(prisma.userQuest.create).toHaveBeenCalledTimes(1);
      expect(prisma.userQuest.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          questId: 'q-1',
          slotId: 'slot-1',
          expiresAt: endOfDay(now),
        },
      });
    });

    it('asks only for quests of the free slot types and skips notIn when nothing was used', async () => {
      vi.useFakeTimers({ now });
      questSlotService.findMany.mockResolvedValue([dailySlot]);
      prisma.userQuest.findMany.mockResolvedValue([]);
      prisma.quest.findMany.mockResolvedValue([quest]);
      prisma.userQuest.create.mockResolvedValue(userQuestRow);

      await service.refillQuestSlots('u-1');

      expect(prisma.quest.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null, type: { in: [QuestType.daily] } },
      });
    });

    it('does not assign the same quest to two slots', async () => {
      vi.useFakeTimers({ now });
      questSlotService.findMany.mockResolvedValue([
        { ...dailySlot, id: 'slot-a' },
        { ...dailySlot, id: 'slot-b' },
      ]);
      prisma.userQuest.findMany.mockResolvedValue([]);
      prisma.quest.findMany.mockResolvedValue([quest]);
      prisma.userQuest.create.mockResolvedValue(userQuestRow);

      await service.refillQuestSlots('u-1');

      expect(prisma.userQuest.create).toHaveBeenCalledTimes(1);
    });

    it('does nothing when the pool is empty', async () => {
      questSlotService.findMany.mockResolvedValue([dailySlot]);
      prisma.userQuest.findMany.mockResolvedValue([]);
      prisma.quest.findMany.mockResolvedValue([]);

      await service.refillQuestSlots('u-1');

      expect(prisma.userQuest.create).not.toHaveBeenCalled();
    });

    it('counts completed quests of the current period as used', async () => {
      vi.useFakeTimers({ now });
      questSlotService.findMany.mockResolvedValue([
        { ...dailySlot, id: 'slot-a' },
        { ...dailySlot, id: 'slot-b' },
      ]);
      prisma.userQuest.findMany.mockResolvedValue([
        userQuestWithQuest({
          questId: 'q-done',
          slotId: 'slot-a',
          completedAt: now,
        }),
      ] as never);
      prisma.quest.findMany.mockResolvedValue([{ ...quest, id: 'q-2' }]);
      prisma.userQuest.create.mockResolvedValue(userQuestRow);

      await service.refillQuestSlots('u-1');

      expect(prisma.quest.findMany).toHaveBeenCalledWith({
        where: {
          deletedAt: null,
          type: { in: [QuestType.daily] },
          id: { notIn: ['q-done'] },
        },
      });
      expect(prisma.userQuest.create).toHaveBeenCalledTimes(1);
      expect(prisma.userQuest.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          questId: 'q-2',
          slotId: 'slot-b',
          expiresAt: endOfDay(now),
        },
      });
    });

    it('does not refill a slot whose quest was completed in the current period', async () => {
      vi.useFakeTimers({ now });
      questSlotService.findMany.mockResolvedValue([dailySlot]);
      prisma.userQuest.findMany.mockResolvedValue([
        { ...userQuestRow, completedAt: now },
      ]);
      prisma.quest.findMany.mockResolvedValue([quest]);

      await service.refillQuestSlots('u-1');

      expect(prisma.userQuest.create).not.toHaveBeenCalled();
    });

    it('ignores a unique-constraint violation (P2002) when the slot is filled concurrently', async () => {
      questSlotService.findMany.mockResolvedValue([dailySlot]);
      prisma.userQuest.findMany.mockResolvedValue([]);
      prisma.quest.findMany.mockResolvedValue([quest]);
      prisma.userQuest.create.mockRejectedValueOnce(p2002);

      await expect(service.refillQuestSlots('u-1')).resolves.toBeUndefined();
    });
  });

  describe('completeQuests', () => {
    it('completes a quest once the progress since assignment reaches the target', async () => {
      vi.useFakeTimers({ now });
      prisma.userQuest.findMany.mockResolvedValue([
        userQuestWithQuest(),
      ] as never);
      prisma.workoutSession.findMany.mockResolvedValue([
        { endedAt: now },
      ] as never);
      prisma.userQuest.updateMany.mockResolvedValue({ count: 1 });

      await service.completeQuests('u-1');

      expect(prisma.workoutSession.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          status: WorkoutSessionStatus.completed,
          endedAt: { gte: now },
        },
        select: { endedAt: true },
      });
      expect(prisma.userQuest.updateMany).toHaveBeenCalledWith({
        where: { id: 'uq-1', completedAt: null },
        data: { completedAt: now, xpAwarded: 50 },
      });
    });

    it('does not complete a quest while the progress is below the target', async () => {
      prisma.userQuest.findMany.mockResolvedValue([
        {
          ...userQuestWithQuest(),
          quest: { ...quest, targetValue: 3 },
        },
      ] as never);
      prisma.workoutSession.findMany.mockResolvedValue([
        { endedAt: now },
        { endedAt: now },
      ] as never);

      await service.completeQuests('u-1');

      expect(prisma.userQuest.updateMany).not.toHaveBeenCalled();
    });

    it('ignores quests that are already completed', async () => {
      prisma.userQuest.findMany.mockResolvedValue([
        userQuestWithQuest({ completedAt: now }),
      ] as never);

      await service.completeQuests('u-1');

      expect(prisma.workoutSession.findMany).not.toHaveBeenCalled();
      expect(prisma.userQuest.updateMany).not.toHaveBeenCalled();
    });

    it('evaluates every pending quest independently with a single progress query', async () => {
      prisma.userQuest.findMany.mockResolvedValue([
        userQuestWithQuest(),
        { ...userQuestWithQuest({ questId: 'q-2' }), id: 'uq-2' },
      ] as never);
      prisma.workoutSession.findMany.mockResolvedValue([
        { endedAt: now },
      ] as never);

      await service.completeQuests('u-1');

      expect(prisma.workoutSession.findMany).toHaveBeenCalledTimes(1);
      expect(prisma.userQuest.updateMany).toHaveBeenCalledTimes(2);
      expect(prisma.userQuest.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'uq-2', completedAt: null },
        }),
      );
    });

    it('loads progress from the earliest assignment and counts each quest from its own assignedAt', async () => {
      const earlier = new Date('2026-01-13T09:00:00Z');
      const later = new Date('2026-01-15T09:00:00Z');

      prisma.userQuest.findMany.mockResolvedValue([
        { ...userQuestWithQuest(), id: 'uq-early', assignedAt: earlier },
        {
          ...userQuestWithQuest({ questId: 'q-2' }),
          id: 'uq-late',
          assignedAt: later,
        },
      ] as never);
      prisma.workoutSession.findMany.mockResolvedValue([
        { endedAt: earlier },
        { endedAt: later },
      ] as never);
      prisma.userQuest.updateMany.mockResolvedValue({ count: 1 });

      await service.completeQuests('u-1');

      expect(prisma.workoutSession.findMany).toHaveBeenCalledTimes(1);
      expect(prisma.workoutSession.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          status: WorkoutSessionStatus.completed,
          endedAt: { gte: earlier },
        },
        select: { endedAt: true },
      });
      expect(prisma.userQuest.updateMany).toHaveBeenCalledTimes(2);
    });

    it('does nothing when the user has no active quests', async () => {
      prisma.userQuest.findMany.mockResolvedValue([]);

      await expect(service.completeQuests('u-1')).resolves.toBeUndefined();

      expect(prisma.workoutSession.findMany).not.toHaveBeenCalled();
      expect(prisma.userQuest.updateMany).not.toHaveBeenCalled();
    });
  });

  describe('workout_plan_count goal', () => {
    it('counts only completed sessions of the assigned plan from the quest assignedAt', async () => {
      const earlier = new Date('2026-01-13T09:00:00Z');
      const later = new Date('2026-01-15T09:00:00Z');

      prisma.userQuest.findMany.mockResolvedValue([
        {
          ...userQuestWithQuest({ questId: 'q-plan', quest: planQuest }),
          id: 'uq-plan',
          assignedAt: later,
        },
      ] as never);
      prisma.workoutSession.findMany.mockResolvedValue([
        { endedAt: later, workoutPlanId: 'plan-1' },
        { endedAt: later, workoutPlanId: 'plan-2' },
        { endedAt: earlier, workoutPlanId: 'plan-1' },
      ] as never);

      const quests = await service.findActiveWithProgress('u-1');

      expect(quests.map((quest) => quest.progress)).toEqual([1]);
      expect(prisma.workoutSession.findMany).toHaveBeenCalledTimes(1);
      expect(prisma.workoutSession.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          status: WorkoutSessionStatus.completed,
          workoutPlanId: { in: ['plan-1'] },
          endedAt: { gte: later },
        },
        select: { endedAt: true, workoutPlanId: true },
      });
    });

    it('loads every referenced plan in a single query and counts each quest from its own assignedAt', async () => {
      const earlier = new Date('2026-01-13T09:00:00Z');
      const later = new Date('2026-01-15T09:00:00Z');

      prisma.userQuest.findMany.mockResolvedValue([
        {
          ...userQuestWithQuest({ questId: 'q-plan', quest: planQuest }),
          id: 'uq-plan',
          assignedAt: earlier,
        },
        {
          ...userQuestWithQuest({
            questId: 'q-plan-2',
            quest: { ...planQuest, id: 'q-plan-2', workoutPlanId: 'plan-2' },
          }),
          id: 'uq-plan-2',
          assignedAt: later,
        },
      ] as never);
      prisma.workoutSession.findMany.mockResolvedValue([
        { endedAt: earlier, workoutPlanId: 'plan-1' },
        { endedAt: later, workoutPlanId: 'plan-1' },
        { endedAt: later, workoutPlanId: 'plan-2' },
      ] as never);

      const quests = await service.findActiveWithProgress('u-1');

      expect(quests.map((quest) => quest.progress)).toEqual([2, 1]);
      expect(prisma.workoutSession.findMany).toHaveBeenCalledTimes(1);
      expect(prisma.workoutSession.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          status: WorkoutSessionStatus.completed,
          workoutPlanId: { in: ['plan-1', 'plan-2'] },
          endedAt: { gte: earlier },
        },
        select: { endedAt: true, workoutPlanId: true },
      });
    });

    it('runs one progress query per goal', async () => {
      prisma.userQuest.findMany.mockResolvedValue([
        userQuestWithQuest(),
        {
          ...userQuestWithQuest({ questId: 'q-plan', quest: planQuest }),
          id: 'uq-plan',
        },
      ] as never);
      prisma.workoutSession.findMany.mockResolvedValue([]);

      await service.findActiveWithProgress('u-1');

      expect(prisma.workoutSession.findMany).toHaveBeenCalledTimes(2);
    });

    it('completes the quest once enough sessions of that plan are finished', async () => {
      vi.useFakeTimers({ now });
      prisma.userQuest.findMany.mockResolvedValue([
        {
          ...userQuestWithQuest({ questId: 'q-plan', quest: planQuest }),
          id: 'uq-plan',
        },
      ] as never);
      prisma.workoutSession.findMany.mockResolvedValue([
        { endedAt: now, workoutPlanId: 'plan-1' },
      ] as never);
      prisma.userQuest.updateMany.mockResolvedValue({ count: 1 });

      await service.completeQuests('u-1');

      expect(prisma.userQuest.updateMany).toHaveBeenCalledWith({
        where: { id: 'uq-plan', completedAt: null },
        data: { completedAt: now, xpAwarded: 50 },
      });
    });

    it('does not count sessions of another plan', async () => {
      prisma.userQuest.findMany.mockResolvedValue([
        {
          ...userQuestWithQuest({ questId: 'q-plan', quest: planQuest }),
          id: 'uq-plan',
        },
      ] as never);
      prisma.workoutSession.findMany.mockResolvedValue([
        { endedAt: now, workoutPlanId: 'plan-2' },
      ] as never);

      await service.completeQuests('u-1');

      expect(prisma.userQuest.updateMany).not.toHaveBeenCalled();
    });

    it('fails fast when a plan quest has no workout plan', async () => {
      prisma.userQuest.findMany.mockResolvedValue([
        userQuestWithQuest({
          questId: 'q-plan',
          quest: { ...planQuest, workoutPlanId: null },
        }),
      ] as never);

      await expect(service.findActiveWithProgress('u-1')).rejects.toThrow(
        'missing required field "workoutPlanId"',
      );
    });
  });

  describe('exercise_count goal', () => {
    it('counts distinct exercises from completed sessions since the quest assignedAt', async () => {
      const earlier = new Date('2026-01-13T09:00:00Z');
      const later = new Date('2026-01-15T09:00:00Z');

      prisma.userQuest.findMany.mockResolvedValue([
        {
          ...userQuestWithQuest({
            questId: 'q-exercise',
            quest: exerciseQuest,
          }),
          id: 'uq-exercise',
          assignedAt: later,
        },
      ] as never);
      prisma.workoutSession.findMany.mockResolvedValue([
        {
          endedAt: later,
          logs: [{ exerciseId: 'e-1' }, { exerciseId: 'e-2' }],
        },
        {
          endedAt: later,
          logs: [{ exerciseId: 'e-2' }, { exerciseId: 'e-3' }],
        },
        { endedAt: earlier, logs: [{ exerciseId: 'e-4' }] },
      ] as never);

      const quests = await service.findActiveWithProgress('u-1');

      expect(quests.map((quest) => quest.progress)).toEqual([3]);
      expect(prisma.workoutSession.findMany).toHaveBeenCalledTimes(1);
      expect(prisma.workoutSession.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          status: WorkoutSessionStatus.completed,
          endedAt: { gte: later },
        },
        select: { endedAt: true, logs: { select: { exerciseId: true } } },
      });
    });

    it('counts each quest from its own assignedAt', async () => {
      const earlier = new Date('2026-01-13T09:00:00Z');
      const later = new Date('2026-01-15T09:00:00Z');

      prisma.userQuest.findMany.mockResolvedValue([
        {
          ...userQuestWithQuest({
            questId: 'q-exercise',
            quest: exerciseQuest,
          }),
          id: 'uq-early',
          assignedAt: earlier,
        },
        {
          ...userQuestWithQuest({
            questId: 'q-exercise-2',
            quest: { ...exerciseQuest, id: 'q-exercise-2' },
          }),
          id: 'uq-late',
          assignedAt: later,
        },
      ] as never);
      prisma.workoutSession.findMany.mockResolvedValue([
        { endedAt: earlier, logs: [{ exerciseId: 'e-1' }] },
        { endedAt: later, logs: [{ exerciseId: 'e-2' }] },
      ] as never);

      const quests = await service.findActiveWithProgress('u-1');

      expect(quests.map((quest) => quest.progress)).toEqual([2, 1]);
    });

    it('completes the quest once enough distinct exercises are done', async () => {
      vi.useFakeTimers({ now });
      prisma.userQuest.findMany.mockResolvedValue([
        {
          ...userQuestWithQuest({
            questId: 'q-exercise',
            quest: exerciseQuest,
          }),
          id: 'uq-exercise',
        },
      ] as never);
      prisma.workoutSession.findMany.mockResolvedValue([
        { endedAt: now, logs: [{ exerciseId: 'e-1' }, { exerciseId: 'e-2' }] },
      ] as never);
      prisma.userQuest.updateMany.mockResolvedValue({ count: 1 });

      await service.completeQuests('u-1');

      expect(prisma.userQuest.updateMany).toHaveBeenCalledWith({
        where: { id: 'uq-exercise', completedAt: null },
        data: { completedAt: now, xpAwarded: 50 },
      });
    });

    it('does not complete the quest when the same exercise is repeated', async () => {
      vi.useFakeTimers({ now });
      prisma.userQuest.findMany.mockResolvedValue([
        {
          ...userQuestWithQuest({
            questId: 'q-exercise',
            quest: exerciseQuest,
          }),
          id: 'uq-exercise',
        },
      ] as never);
      prisma.workoutSession.findMany.mockResolvedValue([
        { endedAt: now, logs: [{ exerciseId: 'e-1' }, { exerciseId: 'e-1' }] },
      ] as never);

      await service.completeQuests('u-1');

      expect(prisma.userQuest.updateMany).not.toHaveBeenCalled();
    });
  });

  describe('exercise_sets_count goal', () => {
    it('counts only the logs of the bound exercise in completed sessions since the quest assignedAt', async () => {
      const earlier = new Date('2026-01-13T09:00:00Z');
      const later = new Date('2026-01-15T09:00:00Z');

      prisma.userQuest.findMany.mockResolvedValue([
        {
          ...userQuestWithQuest({ questId: 'q-sets', quest: exerciseSetQuest }),
          id: 'uq-sets',
          assignedAt: later,
        },
      ] as never);
      prisma.workoutSession.findMany.mockResolvedValue([
        {
          endedAt: later,
          logs: [
            { exerciseId: 'e-1', durationSeconds: null },
            { exerciseId: 'e-1', durationSeconds: null },
            { exerciseId: 'e-2', durationSeconds: null },
          ],
        },
        {
          endedAt: earlier,
          logs: [{ exerciseId: 'e-1', durationSeconds: null }],
        },
      ] as never);

      const quests = await service.findActiveWithProgress('u-1');

      expect(quests.map((quest) => quest.progress)).toEqual([2]);
      expect(prisma.workoutSession.findMany).toHaveBeenCalledTimes(1);
      expect(prisma.workoutSession.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          status: WorkoutSessionStatus.completed,
          endedAt: { gte: later },
        },
        select: {
          endedAt: true,
          logs: {
            where: { exerciseId: { in: ['e-1'] } },
            select: { exerciseId: true, durationSeconds: true },
          },
        },
      });
    });

    it('loads every referenced exercise in a single query and counts each quest from its own assignedAt', async () => {
      const earlier = new Date('2026-01-13T09:00:00Z');
      const later = new Date('2026-01-15T09:00:00Z');

      prisma.userQuest.findMany.mockResolvedValue([
        {
          ...userQuestWithQuest({ questId: 'q-sets', quest: exerciseSetQuest }),
          id: 'uq-sets-1',
          assignedAt: earlier,
        },
        {
          ...userQuestWithQuest({
            questId: 'q-sets-2',
            quest: { ...exerciseSetQuest, id: 'q-sets-2', exerciseId: 'e-2' },
          }),
          id: 'uq-sets-2',
          assignedAt: later,
        },
      ] as never);
      prisma.workoutSession.findMany.mockResolvedValue([
        {
          endedAt: earlier,
          logs: [{ exerciseId: 'e-1', durationSeconds: null }],
        },
        {
          endedAt: later,
          logs: [
            { exerciseId: 'e-1', durationSeconds: null },
            { exerciseId: 'e-2', durationSeconds: null },
          ],
        },
      ] as never);

      const quests = await service.findActiveWithProgress('u-1');

      expect(quests.map((quest) => quest.progress)).toEqual([2, 1]);
      expect(prisma.workoutSession.findMany).toHaveBeenCalledTimes(1);
      expect(prisma.workoutSession.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          status: WorkoutSessionStatus.completed,
          endedAt: { gte: earlier },
        },
        select: {
          endedAt: true,
          logs: {
            where: { exerciseId: { in: ['e-1', 'e-2'] } },
            select: { exerciseId: true, durationSeconds: true },
          },
        },
      });
    });

    it('completes the quest once enough sets are logged', async () => {
      vi.useFakeTimers({ now });
      prisma.userQuest.findMany.mockResolvedValue([
        {
          ...userQuestWithQuest({ questId: 'q-sets', quest: exerciseSetQuest }),
          id: 'uq-sets',
        },
      ] as never);
      prisma.workoutSession.findMany.mockResolvedValue([
        {
          endedAt: now,
          logs: [
            { exerciseId: 'e-1', durationSeconds: null },
            { exerciseId: 'e-1', durationSeconds: null },
            { exerciseId: 'e-1', durationSeconds: null },
          ],
        },
      ] as never);
      prisma.userQuest.updateMany.mockResolvedValue({ count: 1 });

      await service.completeQuests('u-1');

      expect(prisma.userQuest.updateMany).toHaveBeenCalledWith({
        where: { id: 'uq-sets', completedAt: null },
        data: { completedAt: now, xpAwarded: 50 },
      });
    });

    it('fails fast when an exercise quest has no exercise', async () => {
      prisma.userQuest.findMany.mockResolvedValue([
        {
          ...userQuestWithQuest({
            questId: 'q-sets',
            quest: { ...exerciseSetQuest, exerciseId: null },
          }),
          id: 'uq-sets',
        },
      ] as never);

      await expect(service.findActiveWithProgress('u-1')).rejects.toThrow(
        'missing required field "exerciseId"',
      );
      expect(prisma.workoutSession.findMany).not.toHaveBeenCalled();
    });
  });

  describe('exercise_duration_count goal', () => {
    it('sums the duration of the bound exercise only', async () => {
      const later = new Date('2026-01-15T09:00:00Z');

      prisma.userQuest.findMany.mockResolvedValue([
        {
          ...userQuestWithQuest({
            questId: 'q-duration',
            quest: exerciseDurationQuest,
          }),
          id: 'uq-duration',
          assignedAt: later,
        },
      ] as never);
      prisma.workoutSession.findMany.mockResolvedValue([
        {
          endedAt: later,
          logs: [
            { exerciseId: 'e-1', durationSeconds: 60 },
            { exerciseId: 'e-1', durationSeconds: 30 },
            { exerciseId: 'e-2', durationSeconds: 999 },
          ],
        },
      ] as never);

      const quests = await service.findActiveWithProgress('u-1');

      expect(quests.map((quest) => quest.progress)).toEqual([90]);
      expect(prisma.workoutSession.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          status: WorkoutSessionStatus.completed,
          endedAt: { gte: later },
        },
        select: {
          endedAt: true,
          logs: {
            where: { exerciseId: { in: ['e-1'] } },
            select: { exerciseId: true, durationSeconds: true },
          },
        },
      });
    });

    it('treats a missing duration as zero', async () => {
      vi.useFakeTimers({ now });
      prisma.userQuest.findMany.mockResolvedValue([
        {
          ...userQuestWithQuest({
            questId: 'q-duration',
            quest: exerciseDurationQuest,
          }),
          id: 'uq-duration',
        },
      ] as never);
      prisma.workoutSession.findMany.mockResolvedValue([
        {
          endedAt: now,
          logs: [
            { exerciseId: 'e-1', durationSeconds: null },
            { exerciseId: 'e-1', durationSeconds: 45 },
          ],
        },
      ] as never);

      await expect(service.findActiveWithProgress('u-1')).resolves.toEqual([
        expect.objectContaining({ progress: 45 }),
      ]);
    });

    it('completes the quest once the total duration reaches the target', async () => {
      vi.useFakeTimers({ now });
      prisma.userQuest.findMany.mockResolvedValue([
        {
          ...userQuestWithQuest({
            questId: 'q-duration',
            quest: exerciseDurationQuest,
          }),
          id: 'uq-duration',
        },
      ] as never);
      prisma.workoutSession.findMany.mockResolvedValue([
        {
          endedAt: now,
          logs: [
            { exerciseId: 'e-1', durationSeconds: 60 },
            { exerciseId: 'e-1', durationSeconds: 60 },
          ],
        },
      ] as never);
      prisma.userQuest.updateMany.mockResolvedValue({ count: 1 });

      await service.completeQuests('u-1');

      expect(prisma.userQuest.updateMany).toHaveBeenCalledWith({
        where: { id: 'uq-duration', completedAt: null },
        data: { completedAt: now, xpAwarded: 50 },
      });
    });
  });

  describe('findActive', () => {
    it('returns current-period quests, completed ones included, with their quest relation and the slot order', async () => {
      vi.useFakeTimers({ now });
      prisma.userQuest.findMany.mockResolvedValue([userQuestRow]);

      await expect(service.findActive('u-1')).resolves.toEqual([userQuestRow]);

      expect(prisma.userQuest.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          expiresAt: { gte: startOfDay(now) },
        },
        orderBy: { slot: { createdAt: 'asc' } },
        select: userQuestSelect,
      });
    });
  });

  describe('findActiveWithProgress', () => {
    it('returns each quest with the progress made since it was assigned, using a single query', async () => {
      vi.useFakeTimers({ now });
      prisma.userQuest.findMany.mockResolvedValue([
        userQuestWithQuest(),
        { ...userQuestWithQuest({ questId: 'q-2' }), id: 'uq-2' },
      ] as never);
      prisma.workoutSession.findMany.mockResolvedValue([
        { endedAt: now },
        { endedAt: now },
      ] as never);

      await expect(service.findActiveWithProgress('u-1')).resolves.toEqual([
        { ...userQuestWithQuest(), progress: 2 },
        { ...userQuestWithQuest({ questId: 'q-2' }), id: 'uq-2', progress: 2 },
      ]);

      expect(prisma.workoutSession.findMany).toHaveBeenCalledTimes(1);
      expect(prisma.workoutSession.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          status: WorkoutSessionStatus.completed,
          endedAt: { gte: now },
        },
        select: { endedAt: true },
      });
    });

    it('queries the widest window and counts each quest from its own assignedAt', async () => {
      const earlier = new Date('2026-01-13T09:00:00Z');
      const later = new Date('2026-01-15T09:00:00Z');

      prisma.userQuest.findMany.mockResolvedValue([
        { ...userQuestWithQuest(), id: 'uq-early', assignedAt: earlier },
        {
          ...userQuestWithQuest({ questId: 'q-2' }),
          id: 'uq-late',
          assignedAt: later,
        },
      ] as never);
      prisma.workoutSession.findMany.mockResolvedValue([
        { endedAt: earlier },
        { endedAt: later },
      ] as never);

      const quests = await service.findActiveWithProgress('u-1');

      expect(quests.map((quest) => quest.progress)).toEqual([2, 1]);
      expect(prisma.workoutSession.findMany).toHaveBeenCalledTimes(1);
      expect(prisma.workoutSession.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          status: WorkoutSessionStatus.completed,
          endedAt: { gte: earlier },
        },
        select: { endedAt: true },
      });
    });

    it('reports zero progress for a goal that has not been advanced yet', async () => {
      prisma.userQuest.findMany.mockResolvedValue([
        userQuestWithQuest(),
      ] as never);
      prisma.workoutSession.findMany.mockResolvedValue([]);

      await expect(service.findActiveWithProgress('u-1')).resolves.toEqual([
        { ...userQuestWithQuest(), progress: 0 },
      ]);
    });

    it('counts nothing when the user has no active quests', async () => {
      prisma.userQuest.findMany.mockResolvedValue([]);

      await expect(service.findActiveWithProgress('u-1')).resolves.toEqual([]);

      expect(prisma.workoutSession.findMany).not.toHaveBeenCalled();
    });
  });
});
