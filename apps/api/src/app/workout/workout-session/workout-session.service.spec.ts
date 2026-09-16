import { NotFoundException } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { PrismaService } from '../../prisma/prisma.service';
import { WorkoutSession } from './workout-session.model';
import { WorkoutSessionService } from './workout-session.service';

describe('WorkoutSessionService', () => {
  let service: WorkoutSessionService;

  const prisma = mockDeep<PrismaService>();

  const session = {
    id: 's-1',
    userId: 'u-1',
    workoutPlanId: 'p-1',
    startedAt: new Date('2026-01-15T10:00:00Z'),
    endedAt: null,
    xpAwarded: 0,
  };

  const planRow = {
    id: 'p-1',
    slug: 'push-day-prime',
    title: 'Push Day Prime',
    description: null,
    imagePath: null,
    xpReward: 100,
    createdAt: new Date('2026-01-15T09:00:00Z'),
    updatedAt: new Date('2026-01-15T09:00:00Z'),
    deletedAt: null,
  };

  const planWithExercises = (exercises: Array<{ targetSets: number }>) => ({
    ...planRow,
    exercises,
  });

  beforeEach(() => {
    mockReset(prisma);
    service = new WorkoutSessionService(prisma);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('start', () => {
    it('starts a session when the workout plan exists', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(planRow);
      prisma.workoutSession.create.mockResolvedValue(session);

      await expect(
        service.start('u-1', { workoutPlanId: 'p-1' }),
      ).resolves.toEqual(session);

      expect(prisma.workoutPlan.findUnique).toHaveBeenCalledWith({
        where: { id: 'p-1', deletedAt: null },
        select: { id: true },
      });
      expect(prisma.workoutSession.create).toHaveBeenCalledWith({
        data: { userId: 'u-1', workoutPlanId: 'p-1' },
      });
    });

    it('throws NotFoundException when the workout plan does not exist', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(null);

      await expect(
        service.start('u-1', { workoutPlanId: 'nope' }),
      ).rejects.toBeInstanceOf(NotFoundException);

      expect(prisma.workoutSession.create).not.toHaveBeenCalled();
    });
  });

  describe('findActive', () => {
    it('returns the most recently started active session', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(session);

      await expect(service.findActive('u-1')).resolves.toEqual(session);

      expect(prisma.workoutSession.findFirst).toHaveBeenCalledWith({
        where: { userId: 'u-1', endedAt: null },
        orderBy: { startedAt: 'desc' },
      });
    });

    it('returns null when there is no active session', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(null);

      await expect(service.findActive('u-1')).resolves.toBeNull();
    });
  });

  describe('findOne', () => {
    it('returns the session scoped to the user', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(session);

      await expect(service.findOne('u-1', 's-1')).resolves.toEqual(session);

      expect(prisma.workoutSession.findFirst).toHaveBeenCalledWith({
        where: { id: 's-1', userId: 'u-1' },
      });
    });

    it('throws NotFoundException when the session is not found', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(null);

      await expect(service.findOne('u-1', 'nope')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('findPaginated', () => {
    it('returns finished sessions with pagination metadata', async () => {
      prisma.workoutSession.findMany.mockResolvedValue([session]);
      prisma.workoutSession.count.mockResolvedValue(25);
      const pagination: PaginationArgs = { page: 2, limit: 10 };

      await expect(service.findPaginated('u-1', pagination)).resolves.toEqual({
        items: [session],
        pagination: { page: 2, limit: 10, totalCount: 25, totalPages: 3 },
      });

      expect(prisma.workoutSession.findMany).toHaveBeenCalledWith({
        where: { userId: 'u-1', endedAt: { not: null } },
        skip: 10,
        take: 10,
        orderBy: { startedAt: 'desc' },
      });
      expect(prisma.workoutSession.count).toHaveBeenCalledWith({
        where: { userId: 'u-1', endedAt: { not: null } },
      });
    });

    it('returns an empty page with zero pages when nothing matches', async () => {
      prisma.workoutSession.findMany.mockResolvedValue([]);
      prisma.workoutSession.count.mockResolvedValue(0);
      const pagination: PaginationArgs = { page: 1, limit: 12 };

      await expect(service.findPaginated('u-1', pagination)).resolves.toEqual({
        items: [],
        pagination: { page: 1, limit: 12, totalCount: 0, totalPages: 0 },
      });
    });
  });

  describe('end', () => {
    it('throws NotFoundException when the session is not found', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(null);

      await expect(service.end('u-1', 'nope')).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.workoutSession.update).not.toHaveBeenCalled();
    });

    it('returns the session as-is when it is already ended', async () => {
      const endedAt = new Date('2026-01-15T11:00:00Z');
      const endedSession = { ...session, endedAt };
      prisma.workoutSession.findFirst
        .mockResolvedValueOnce(endedSession)
        .mockResolvedValueOnce(endedSession);

      await expect(service.end('u-1', 's-1')).resolves.toEqual(endedSession);

      expect(prisma.workoutSession.update).not.toHaveBeenCalled();
      expect(prisma.workoutPlan.findUnique).not.toHaveBeenCalled();
    });

    it('ends an active session and awards XP proportional to completed sets', async () => {
      const endedAt = new Date('2026-01-15T11:00:00Z');
      vi.useFakeTimers({ now: endedAt });

      prisma.workoutSession.findFirst.mockResolvedValue(session);
      prisma.workoutPlan.findUnique.mockResolvedValue(
        planWithExercises([{ targetSets: 3 }, { targetSets: 3 }]),
      );
      prisma.workoutSessionLog.count.mockResolvedValue(3);
      prisma.workoutSession.update.mockResolvedValue({
        ...session,
        endedAt,
        xpAwarded: 50,
      });

      await expect(service.end('u-1', 's-1')).resolves.toEqual({
        ...session,
        endedAt,
        xpAwarded: 50,
      });

      expect(prisma.workoutSession.update).toHaveBeenCalledWith({
        where: { id: 's-1' },
        data: { endedAt, xpAwarded: 50 },
      });
    });

    it('awards the full XP reward when all target sets are completed', async () => {
      const endedAt = new Date('2026-01-15T11:00:00Z');
      vi.useFakeTimers({ now: endedAt });

      prisma.workoutSession.findFirst.mockResolvedValue(session);
      prisma.workoutPlan.findUnique.mockResolvedValue(
        planWithExercises([{ targetSets: 3 }]),
      );
      prisma.workoutSessionLog.count.mockResolvedValue(5);
      prisma.workoutSession.update.mockResolvedValue({
        ...session,
        endedAt,
        xpAwarded: 100,
      });

      await service.end('u-1', 's-1');

      expect(prisma.workoutSession.update).toHaveBeenCalledWith({
        where: { id: 's-1' },
        data: { endedAt, xpAwarded: 100 },
      });
    });

    it('awards 0 XP when the workout plan is gone', async () => {
      const endedAt = new Date('2026-01-15T11:00:00Z');
      vi.useFakeTimers({ now: endedAt });

      prisma.workoutSession.findFirst.mockResolvedValue(session);
      prisma.workoutPlan.findUnique.mockResolvedValue(null);
      prisma.workoutSession.update.mockResolvedValue({
        ...session,
        endedAt,
        xpAwarded: 0,
      });

      await service.end('u-1', 's-1');

      expect(prisma.workoutSession.update).toHaveBeenCalledWith({
        where: { id: 's-1' },
        data: { endedAt, xpAwarded: 0 },
      });
    });
  });

  describe('xpProgress', () => {
    it('returns the XP share proportional to completed sets', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(
        planWithExercises([{ targetSets: 3 }]),
      );
      prisma.workoutSessionLog.count.mockResolvedValue(1);

      await expect(service.xpProgress(session as WorkoutSession)).resolves.toBe(
        33,
      );
    });

    it('returns 0 when the workout plan is not found', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(null);
      prisma.workoutSessionLog.count.mockResolvedValue(0);

      await expect(service.xpProgress(session as WorkoutSession)).resolves.toBe(
        0,
      );
    });

    it('returns 0 when the plan has no exercises', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(planWithExercises([]));
      prisma.workoutSessionLog.count.mockResolvedValue(0);

      await expect(service.xpProgress(session as WorkoutSession)).resolves.toBe(
        0,
      );
    });

    it('never exceeds the plan XP reward', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(
        planWithExercises([{ targetSets: 2 }]),
      );
      prisma.workoutSessionLog.count.mockResolvedValue(10);

      await expect(service.xpProgress(session as WorkoutSession)).resolves.toBe(
        100,
      );
    });
  });

  describe('getTotalXp', () => {
    it('sums xpAwarded of completed sessions only', async () => {
      prisma.workoutSession.aggregate.mockResolvedValue({
        _sum: { xpAwarded: 150 },
      } as never);

      await expect(service.getTotalXp('u-1')).resolves.toBe(150);

      expect(prisma.workoutSession.aggregate).toHaveBeenCalledWith({
        where: { userId: 'u-1', endedAt: { not: null } },
        _sum: { xpAwarded: true },
      });
    });

    it('returns 0 when no completed session has xp', async () => {
      prisma.workoutSession.aggregate.mockResolvedValue({
        _sum: { xpAwarded: null },
      } as never);

      await expect(service.getTotalXp('u-1')).resolves.toBe(0);
    });
  });
});
