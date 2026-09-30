import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import type { Quest } from '../../prisma/generated/client';
import { QuestGoal, QuestType } from '../../prisma/generated/enums';
import { WorkoutSessionService } from '../../workout/workout-session/workout-session.service';
import {
  type QuestProgressSession,
  type QuestProgressTarget,
  QuestProgressService,
} from './quest-progress.service';

describe('QuestProgressService', () => {
  let service: QuestProgressService;

  const workoutSessionService = mockDeep<WorkoutSessionService>();

  const now = new Date('2026-01-15T10:00:00Z');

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

  const setQuest = {
    ...quest,
    id: 'q-sets',
    goal: QuestGoal.exercise_sets_count,
    targetValue: 3,
    exerciseId: 'e-1',
  };

  const durationQuest = {
    ...quest,
    id: 'q-duration',
    goal: QuestGoal.exercise_duration_count,
    targetValue: 120,
    exerciseId: 'e-1',
  };

  const target = (
    overrides: {
      id?: string;
      assignedAt?: Date;
      quest?: Partial<Quest>;
    } = {},
  ): QuestProgressTarget => ({
    id: overrides.id ?? 'uq-1',
    assignedAt: overrides.assignedAt ?? now,
    quest: { ...quest, ...overrides.quest },
  });

  const completedSession = (
    overrides: Partial<QuestProgressSession> = {},
  ): QuestProgressSession => ({
    endedAt: now,
    workoutPlanId: 'plan-1',
    logs: [],
    ...overrides,
  });

  const log = (exerciseId: string, durationSeconds: number | null = null) => ({
    exerciseId,
    durationSeconds,
  });

  beforeEach(() => {
    mockReset(workoutSessionService);
    service = new QuestProgressService(workoutSessionService);
  });

  describe('workout_count', () => {
    it('counts completed sessions since the quest was assigned', async () => {
      const later = new Date('2026-01-15T09:00:00Z');
      workoutSessionService.findCompletedSince.mockResolvedValue([
        completedSession({ endedAt: later }),
        completedSession({ endedAt: later }),
        completedSession({ endedAt: new Date('2026-01-13T09:00:00Z') }),
      ]);

      const progress = await service.computeBatch('u-1', [
        target({ assignedAt: later }),
      ]);

      expect(progress.get('uq-1')).toBe(2);
    });

    it('queries from the earliest assignment and counts each quest from its own assignedAt', async () => {
      const earlier = new Date('2026-01-13T09:00:00Z');
      const later = new Date('2026-01-15T09:00:00Z');
      workoutSessionService.findCompletedSince.mockResolvedValue([
        completedSession({ endedAt: earlier }),
        completedSession({ endedAt: later }),
      ]);

      const progress = await service.computeBatch('u-1', [
        target({ id: 'uq-early', assignedAt: earlier }),
        target({ id: 'uq-late', assignedAt: later }),
      ]);

      expect(progress.get('uq-early')).toBe(2);
      expect(progress.get('uq-late')).toBe(1);
      expect(workoutSessionService.findCompletedSince).toHaveBeenCalledWith(
        'u-1',
        earlier,
      );
    });
  });

  describe('workout_plan_count', () => {
    it('counts only completed sessions of the bound plan since the quest assignedAt', async () => {
      const earlier = new Date('2026-01-13T09:00:00Z');
      const later = new Date('2026-01-15T09:00:00Z');
      workoutSessionService.findCompletedSince.mockResolvedValue([
        completedSession({ endedAt: later, workoutPlanId: 'plan-1' }),
        completedSession({ endedAt: later, workoutPlanId: 'plan-2' }),
        completedSession({ endedAt: earlier, workoutPlanId: 'plan-1' }),
      ]);

      const progress = await service.computeBatch('u-1', [
        target({ quest: planQuest, assignedAt: later }),
      ]);

      expect(progress.get('uq-1')).toBe(1);
    });

    it('counts every bound plan from one query, each quest from its own assignedAt', async () => {
      const earlier = new Date('2026-01-13T09:00:00Z');
      const later = new Date('2026-01-15T09:00:00Z');
      workoutSessionService.findCompletedSince.mockResolvedValue([
        completedSession({ endedAt: earlier, workoutPlanId: 'plan-1' }),
        completedSession({ endedAt: later, workoutPlanId: 'plan-1' }),
        completedSession({ endedAt: later, workoutPlanId: 'plan-2' }),
      ]);

      const progress = await service.computeBatch('u-1', [
        target({
          id: 'uq-plan',
          assignedAt: earlier,
          quest: planQuest,
        }),
        target({
          id: 'uq-plan-2',
          assignedAt: later,
          quest: { ...planQuest, id: 'q-plan-2', workoutPlanId: 'plan-2' },
        }),
      ]);

      expect(progress.get('uq-plan')).toBe(2);
      expect(progress.get('uq-plan-2')).toBe(1);
      expect(workoutSessionService.findCompletedSince).toHaveBeenCalledTimes(1);
    });

    it('throws when a plan quest has no workout plan', async () => {
      workoutSessionService.findCompletedSince.mockResolvedValue([]);

      await expect(
        service.computeBatch('u-1', [
          target({ quest: { ...planQuest, workoutPlanId: null } }),
        ]),
      ).rejects.toThrow('missing required field "workoutPlanId"');
    });
  });

  describe('exercise_count', () => {
    it('counts distinct exercises from completed sessions since the quest assignedAt', async () => {
      const earlier = new Date('2026-01-13T09:00:00Z');
      const later = new Date('2026-01-15T09:00:00Z');
      workoutSessionService.findCompletedSince.mockResolvedValue([
        completedSession({ endedAt: later, logs: [log('e-1'), log('e-2')] }),
        completedSession({ endedAt: later, logs: [log('e-2'), log('e-3')] }),
        completedSession({ endedAt: earlier, logs: [log('e-4')] }),
      ]);

      const progress = await service.computeBatch('u-1', [
        target({ quest: exerciseQuest, assignedAt: later }),
      ]);

      expect(progress.get('uq-1')).toBe(3);
    });

    it('counts each quest from its own assignedAt', async () => {
      const earlier = new Date('2026-01-13T09:00:00Z');
      const later = new Date('2026-01-15T09:00:00Z');
      workoutSessionService.findCompletedSince.mockResolvedValue([
        completedSession({ endedAt: earlier, logs: [log('e-1')] }),
        completedSession({ endedAt: later, logs: [log('e-2')] }),
      ]);

      const progress = await service.computeBatch('u-1', [
        target({ id: 'uq-early', assignedAt: earlier, quest: exerciseQuest }),
        target({
          id: 'uq-late',
          assignedAt: later,
          quest: { ...exerciseQuest, id: 'q-exercise-2' },
        }),
      ]);

      expect(progress.get('uq-early')).toBe(2);
      expect(progress.get('uq-late')).toBe(1);
    });
  });

  describe('exercise_sets_count', () => {
    it('counts only the logs of the bound exercise since the quest assignedAt', async () => {
      const earlier = new Date('2026-01-13T09:00:00Z');
      const later = new Date('2026-01-15T09:00:00Z');
      workoutSessionService.findCompletedSince.mockResolvedValue([
        completedSession({
          endedAt: later,
          logs: [log('e-1'), log('e-1'), log('e-2')],
        }),
        completedSession({ endedAt: earlier, logs: [log('e-1')] }),
      ]);

      const progress = await service.computeBatch('u-1', [
        target({ quest: setQuest, assignedAt: later }),
      ]);

      expect(progress.get('uq-1')).toBe(2);
    });

    it('counts every bound exercise from one query, each quest from its own assignedAt', async () => {
      const earlier = new Date('2026-01-13T09:00:00Z');
      const later = new Date('2026-01-15T09:00:00Z');
      workoutSessionService.findCompletedSince.mockResolvedValue([
        completedSession({ endedAt: earlier, logs: [log('e-1')] }),
        completedSession({ endedAt: later, logs: [log('e-1'), log('e-2')] }),
      ]);

      const progress = await service.computeBatch('u-1', [
        target({ id: 'uq-sets-1', assignedAt: earlier, quest: setQuest }),
        target({
          id: 'uq-sets-2',
          assignedAt: later,
          quest: { ...setQuest, id: 'q-sets-2', exerciseId: 'e-2' },
        }),
      ]);

      expect(progress.get('uq-sets-1')).toBe(2);
      expect(progress.get('uq-sets-2')).toBe(1);
      expect(workoutSessionService.findCompletedSince).toHaveBeenCalledTimes(1);
    });

    it('throws when an exercise quest has no exercise', async () => {
      workoutSessionService.findCompletedSince.mockResolvedValue([]);

      await expect(
        service.computeBatch('u-1', [
          target({ quest: { ...setQuest, exerciseId: null } }),
        ]),
      ).rejects.toThrow('missing required field "exerciseId"');
    });
  });

  describe('exercise_duration_count', () => {
    it('sums the duration of the bound exercise only', async () => {
      const later = new Date('2026-01-15T09:00:00Z');
      workoutSessionService.findCompletedSince.mockResolvedValue([
        completedSession({
          endedAt: later,
          logs: [log('e-1', 60), log('e-1', 30), log('e-2', 999)],
        }),
      ]);

      const progress = await service.computeBatch('u-1', [
        target({ quest: durationQuest, assignedAt: later }),
      ]);

      expect(progress.get('uq-1')).toBe(90);
    });

    it('treats a missing duration as zero', async () => {
      workoutSessionService.findCompletedSince.mockResolvedValue([
        completedSession({ logs: [log('e-1', null), log('e-1', 45)] }),
      ]);

      const progress = await service.computeBatch('u-1', [
        target({ quest: durationQuest }),
      ]);

      expect(progress.get('uq-1')).toBe(45);
    });
  });

  it('returns an empty map and does not query sessions when there are no quests', async () => {
    const progress = await service.computeBatch('u-1', []);

    expect(progress.size).toBe(0);
    expect(workoutSessionService.findCompletedSince).not.toHaveBeenCalled();
  });

  it('runs a single session query for quests of different goals', async () => {
    workoutSessionService.findCompletedSince.mockResolvedValue([]);

    await service.computeBatch('u-1', [
      target(),
      target({ id: 'uq-plan', quest: planQuest }),
    ]);

    expect(workoutSessionService.findCompletedSince).toHaveBeenCalledTimes(1);
  });
});
