import { NotFoundException } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { PrismaService } from '../../prisma/prisma.service';
import { WorkoutSession } from './workout-session.model';
import { WorkoutSessionService } from './workout-session.service';

describe('WorkoutSessionService', () => {
  let service: WorkoutSessionService;

  const prismaMock = {
    workoutPlan: {
      findUnique: vi.fn(),
    },
    workoutSession: {
      create: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      update: vi.fn(),
    },
    workoutSessionLog: {
      count: vi.fn(),
    },
  };

  const session = {
    id: 's-1',
    userId: 'u-1',
    workoutPlanId: 'p-1',
    startedAt: new Date('2026-01-15T10:00:00Z'),
    endedAt: null,
    xpAwarded: 0,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    service = new WorkoutSessionService(prismaMock as unknown as PrismaService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('start', () => {
    it('starts a session when the workout plan exists', async () => {
      prismaMock.workoutPlan.findUnique.mockResolvedValue({ id: 'p-1' });
      prismaMock.workoutSession.create.mockResolvedValue(session);

      await expect(
        service.start('u-1', { workoutPlanId: 'p-1' }),
      ).resolves.toEqual(session);

      expect(prismaMock.workoutPlan.findUnique).toHaveBeenCalledWith({
        where: { id: 'p-1', deletedAt: null },
        select: { id: true },
      });
      expect(prismaMock.workoutSession.create).toHaveBeenCalledWith({
        data: { userId: 'u-1', workoutPlanId: 'p-1' },
      });
    });

    it('throws NotFoundException when the workout plan does not exist', async () => {
      prismaMock.workoutPlan.findUnique.mockResolvedValue(null);

      await expect(
        service.start('u-1', { workoutPlanId: 'nope' }),
      ).rejects.toBeInstanceOf(NotFoundException);

      expect(prismaMock.workoutSession.create).not.toHaveBeenCalled();
    });
  });

  describe('findActive', () => {
    it('returns the most recently started active session', async () => {
      prismaMock.workoutSession.findFirst.mockResolvedValue(session);

      await expect(service.findActive('u-1')).resolves.toEqual(session);

      expect(prismaMock.workoutSession.findFirst).toHaveBeenCalledWith({
        where: { userId: 'u-1', endedAt: null },
        orderBy: { startedAt: 'desc' },
      });
    });

    it('returns null when there is no active session', async () => {
      prismaMock.workoutSession.findFirst.mockResolvedValue(null);

      await expect(service.findActive('u-1')).resolves.toBeNull();
    });
  });

  describe('findOne', () => {
    it('returns the session scoped to the user', async () => {
      prismaMock.workoutSession.findFirst.mockResolvedValue(session);

      await expect(service.findOne('u-1', 's-1')).resolves.toEqual(session);

      expect(prismaMock.workoutSession.findFirst).toHaveBeenCalledWith({
        where: { id: 's-1', userId: 'u-1' },
      });
    });

    it('throws NotFoundException when the session is not found', async () => {
      prismaMock.workoutSession.findFirst.mockResolvedValue(null);

      await expect(service.findOne('u-1', 'nope')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('findPaginated', () => {
    it('returns finished sessions with pagination metadata', async () => {
      prismaMock.workoutSession.findMany.mockResolvedValue([session]);
      prismaMock.workoutSession.count.mockResolvedValue(25);
      const pagination: PaginationArgs = { page: 2, limit: 10 };

      await expect(service.findPaginated('u-1', pagination)).resolves.toEqual({
        items: [session],
        pagination: { page: 2, limit: 10, totalCount: 25, totalPages: 3 },
      });

      expect(prismaMock.workoutSession.findMany).toHaveBeenCalledWith({
        where: { userId: 'u-1', endedAt: { not: null } },
        skip: 10,
        take: 10,
        orderBy: { startedAt: 'desc' },
      });
      expect(prismaMock.workoutSession.count).toHaveBeenCalledWith({
        where: { userId: 'u-1', endedAt: { not: null } },
      });
    });

    it('returns an empty page with zero pages when nothing matches', async () => {
      prismaMock.workoutSession.findMany.mockResolvedValue([]);
      prismaMock.workoutSession.count.mockResolvedValue(0);
      const pagination: PaginationArgs = { page: 1, limit: 12 };

      await expect(service.findPaginated('u-1', pagination)).resolves.toEqual({
        items: [],
        pagination: { page: 1, limit: 12, totalCount: 0, totalPages: 0 },
      });
    });
  });

  describe('end', () => {
    it('throws NotFoundException when the session is not found', async () => {
      prismaMock.workoutSession.findFirst.mockResolvedValue(null);

      await expect(service.end('u-1', 'nope')).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prismaMock.workoutSession.update).not.toHaveBeenCalled();
    });

    it('returns the session as-is when it is already ended', async () => {
      const endedAt = new Date('2026-01-15T11:00:00Z');
      prismaMock.workoutSession.findFirst
        .mockResolvedValueOnce({
          id: 's-1',
          endedAt,
          workoutPlanId: 'p-1',
        })
        .mockResolvedValueOnce({ ...session, endedAt });

      await expect(service.end('u-1', 's-1')).resolves.toEqual({
        ...session,
        endedAt,
      });

      expect(prismaMock.workoutSession.update).not.toHaveBeenCalled();
      expect(prismaMock.workoutPlan.findUnique).not.toHaveBeenCalled();
    });

    it('ends an active session and awards XP proportional to completed sets', async () => {
      const endedAt = new Date('2026-01-15T11:00:00Z');
      vi.useFakeTimers({ now: endedAt });

      prismaMock.workoutSession.findFirst.mockResolvedValue({
        id: 's-1',
        endedAt: null,
        workoutPlanId: 'p-1',
      });
      prismaMock.workoutPlan.findUnique.mockResolvedValue({
        xpReward: 100,
        exercises: [{ targetSets: 3 }, { targetSets: 3 }],
      });
      prismaMock.workoutSessionLog.count.mockResolvedValue(3);
      prismaMock.workoutSession.update.mockResolvedValue({
        ...session,
        endedAt,
        xpAwarded: 50,
      });

      await expect(service.end('u-1', 's-1')).resolves.toEqual({
        ...session,
        endedAt,
        xpAwarded: 50,
      });

      expect(prismaMock.workoutSession.update).toHaveBeenCalledWith({
        where: { id: 's-1' },
        data: { endedAt, xpAwarded: 50 },
      });
    });

    it('awards the full XP reward when all target sets are completed', async () => {
      const endedAt = new Date('2026-01-15T11:00:00Z');
      vi.useFakeTimers({ now: endedAt });

      prismaMock.workoutSession.findFirst.mockResolvedValue({
        id: 's-1',
        endedAt: null,
        workoutPlanId: 'p-1',
      });
      prismaMock.workoutPlan.findUnique.mockResolvedValue({
        xpReward: 100,
        exercises: [{ targetSets: 3 }],
      });
      prismaMock.workoutSessionLog.count.mockResolvedValue(5);
      prismaMock.workoutSession.update.mockResolvedValue({
        ...session,
        endedAt,
        xpAwarded: 100,
      });

      await service.end('u-1', 's-1');

      expect(prismaMock.workoutSession.update).toHaveBeenCalledWith({
        where: { id: 's-1' },
        data: { endedAt, xpAwarded: 100 },
      });
    });

    it('awards 0 XP when the workout plan is gone', async () => {
      const endedAt = new Date('2026-01-15T11:00:00Z');
      vi.useFakeTimers({ now: endedAt });

      prismaMock.workoutSession.findFirst.mockResolvedValue({
        id: 's-1',
        endedAt: null,
        workoutPlanId: 'p-1',
      });
      prismaMock.workoutPlan.findUnique.mockResolvedValue(null);
      prismaMock.workoutSession.update.mockResolvedValue({
        ...session,
        endedAt,
        xpAwarded: 0,
      });

      await service.end('u-1', 's-1');

      expect(prismaMock.workoutSession.update).toHaveBeenCalledWith({
        where: { id: 's-1' },
        data: { endedAt, xpAwarded: 0 },
      });
    });
  });

  describe('xpProgress', () => {
    it('returns the XP share proportional to completed sets', async () => {
      prismaMock.workoutPlan.findUnique.mockResolvedValue({
        xpReward: 100,
        exercises: [{ targetSets: 3 }],
      });
      prismaMock.workoutSessionLog.count.mockResolvedValue(1);

      await expect(service.xpProgress(session as WorkoutSession)).resolves.toBe(
        33,
      );
    });

    it('returns 0 when the workout plan is not found', async () => {
      prismaMock.workoutPlan.findUnique.mockResolvedValue(null);
      prismaMock.workoutSessionLog.count.mockResolvedValue(0);

      await expect(service.xpProgress(session as WorkoutSession)).resolves.toBe(
        0,
      );
    });

    it('returns 0 when the plan has no exercises', async () => {
      prismaMock.workoutPlan.findUnique.mockResolvedValue({
        xpReward: 100,
        exercises: [],
      });
      prismaMock.workoutSessionLog.count.mockResolvedValue(0);

      await expect(service.xpProgress(session as WorkoutSession)).resolves.toBe(
        0,
      );
    });

    it('never exceeds the plan XP reward', async () => {
      prismaMock.workoutPlan.findUnique.mockResolvedValue({
        xpReward: 100,
        exercises: [{ targetSets: 2 }],
      });
      prismaMock.workoutSessionLog.count.mockResolvedValue(10);

      await expect(service.xpProgress(session as WorkoutSession)).resolves.toBe(
        100,
      );
    });
  });
});
