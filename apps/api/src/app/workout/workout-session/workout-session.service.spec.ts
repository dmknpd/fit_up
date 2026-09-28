import { NotFoundException } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { Prisma } from '../../prisma/generated/client';
import { WorkoutSessionStatus } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { UserQuestService } from '../../quest/user-quest/user-quest.service';
import { XpService } from '../../xp/xp.service';
import { WorkoutSessionService } from './workout-session.service';

describe('WorkoutSessionService', () => {
  let service: WorkoutSessionService;

  const prisma = mockDeep<PrismaService>();
  const userQuestService = mockDeep<UserQuestService>();
  const xpService = mockDeep<XpService>();

  const session = {
    id: 's-1',
    userId: 'u-1',
    workoutPlanId: 'p-1',
    startedAt: new Date('2026-01-15T10:00:00Z'),
    endedAt: null,
    status: WorkoutSessionStatus.active,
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

  const p2002 = new Prisma.PrismaClientKnownRequestError(
    'Unique constraint failed',
    { code: 'P2002', clientVersion: '7.9.1' },
  );

  const planWithExercises = (exercises: Array<{ targetSets: number }>) => ({
    ...planRow,
    exercises,
  });

  beforeEach(() => {
    mockReset(prisma);
    mockReset(userQuestService);
    mockReset(xpService);
    service = new WorkoutSessionService(prisma, userQuestService, xpService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('start', () => {
    it('starts a session when the workout plan exists', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(planRow);
      prisma.workoutSession.findFirst.mockResolvedValue(null);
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

    it('refills quest slots before the session is created', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(planRow);
      prisma.workoutSession.findFirst.mockResolvedValue(null);
      prisma.workoutSession.create.mockResolvedValue(session);
      userQuestService.refillQuestSlots.mockImplementation(async () => {
        expect(prisma.workoutSession.create).not.toHaveBeenCalled();
      });

      await service.start('u-1', { workoutPlanId: 'p-1' });

      expect(userQuestService.refillQuestSlots).toHaveBeenCalledWith('u-1');
      expect(prisma.workoutSession.create).toHaveBeenCalledTimes(1);
    });

    it('returns the active session on a repeated start without validating the plan or creating a new one', async () => {
      const activeSession = { ...session, id: 's-active ' };

      prisma.workoutSession.findFirst.mockResolvedValue(activeSession);

      await expect(
        service.start('u-1', { workoutPlanId: 'p-1' }),
      ).resolves.toEqual(activeSession);

      expect(prisma.workoutPlan.findUnique).not.toHaveBeenCalled();
      expect(userQuestService.refillQuestSlots).not.toHaveBeenCalled();
      expect(prisma.workoutSession.create).not.toHaveBeenCalled();
    });

    it('returns the session that is already active when a concurrent start wins the race', async () => {
      const activeSession = { ...session, id: 's-active' };

      prisma.workoutPlan.findUnique.mockResolvedValue(planRow);
      prisma.workoutSession.create.mockRejectedValue(p2002);
      prisma.workoutSession.findFirst
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(activeSession);

      await expect(
        service.start('u-1', { workoutPlanId: 'p-1' }),
      ).resolves.toEqual(activeSession);

      expect(prisma.workoutSession.create).toHaveBeenCalledTimes(1);
    });

    it('rethrows the unique violation when no active session can be returned', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(planRow);
      prisma.workoutSession.create.mockRejectedValue(p2002);
      prisma.workoutSession.findFirst.mockResolvedValue(null);

      await expect(service.start('u-1', { workoutPlanId: 'p-1' })).rejects.toBe(
        p2002,
      );
    });

    it('throws NotFoundException when the workout plan does not exist', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(null);
      prisma.workoutPlan.findUnique.mockResolvedValue(null);

      await expect(
        service.start('u-1', { workoutPlanId: 'nope' }),
      ).rejects.toBeInstanceOf(NotFoundException);

      expect(prisma.workoutSession.create).not.toHaveBeenCalled();
      expect(userQuestService.refillQuestSlots).not.toHaveBeenCalled();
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

  describe('findActiveByIdOrThrow', () => {
    it('returns the active session ref scoped to the user', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(session);

      await expect(
        service.findActiveByIdOrThrow('u-1', 's-1'),
      ).resolves.toEqual(session);

      expect(prisma.workoutSession.findFirst).toHaveBeenCalledWith({
        where: { id: 's-1', userId: 'u-1', endedAt: null },
        select: { id: true, workoutPlanId: true },
      });
    });

    it('throws NotFoundException when there is no active session', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(null);

      await expect(
        service.findActiveByIdOrThrow('u-1', 's-1'),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('findOneOrThrow', () => {
    it('returns the session scoped to the user', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(session);

      await expect(service.findOneOrThrow('u-1', 's-1')).resolves.toEqual(
        session,
      );

      expect(prisma.workoutSession.findFirst).toHaveBeenCalledWith({
        where: { id: 's-1', userId: 'u-1' },
      });
    });

    it('throws NotFoundException when the session is not found', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(null);

      await expect(
        service.findOneOrThrow('u-1', 'nope'),
      ).rejects.toBeInstanceOf(NotFoundException);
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

  describe('calculateProgress', () => {
    it('reports a completed session when every target set is logged', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(
        planWithExercises([{ targetSets: 3 }]),
      );
      prisma.workoutSessionLog.count.mockResolvedValue(5);
      xpService.calculateSessionXp.mockReturnValue(100);

      await expect(service.calculateProgress('p-1', 's-1')).resolves.toEqual({
        xpAwarded: 100,
        status: WorkoutSessionStatus.completed,
      });
      expect(xpService.calculateSessionXp).toHaveBeenCalledWith(100, 5, 3);
    });

    it('reports a partial session when only some target sets are logged', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(
        planWithExercises([{ targetSets: 3 }, { targetSets: 3 }]),
      );
      prisma.workoutSessionLog.count.mockResolvedValue(3);
      xpService.calculateSessionXp.mockReturnValue(50);

      await expect(service.calculateProgress('p-1', 's-1')).resolves.toEqual({
        xpAwarded: 50,
        status: WorkoutSessionStatus.partial,
      });
      expect(xpService.calculateSessionXp).toHaveBeenCalledWith(100, 3, 6);
    });

    it('reports an aborted session when nothing was logged', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(
        planWithExercises([{ targetSets: 3 }]),
      );
      prisma.workoutSessionLog.count.mockResolvedValue(0);
      xpService.calculateSessionXp.mockReturnValue(0);

      await expect(service.calculateProgress('p-1', 's-1')).resolves.toEqual({
        xpAwarded: 0,
        status: WorkoutSessionStatus.aborted,
      });
      expect(xpService.calculateSessionXp).toHaveBeenCalledWith(100, 0, 3);
    });

    it('reports a partial session when the workout plan is gone', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(null);
      prisma.workoutSessionLog.count.mockResolvedValue(2);
      xpService.calculateSessionXp.mockReturnValue(0);

      await expect(service.calculateProgress('p-1', 's-1')).resolves.toEqual({
        xpAwarded: 0,
        status: WorkoutSessionStatus.partial,
      });
      expect(xpService.calculateSessionXp).toHaveBeenCalledWith(0, 2, 0);
    });

    it('reports an aborted session when the plan has no exercises', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(planWithExercises([]));
      prisma.workoutSessionLog.count.mockResolvedValue(0);
      xpService.calculateSessionXp.mockReturnValue(0);

      await expect(service.calculateProgress('p-1', 's-1')).resolves.toEqual({
        xpAwarded: 0,
        status: WorkoutSessionStatus.aborted,
      });
      expect(xpService.calculateSessionXp).toHaveBeenCalledWith(100, 0, 0);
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
      prisma.workoutSession.findFirst.mockResolvedValue(endedSession);

      await expect(service.end('u-1', 's-1')).resolves.toEqual(endedSession);

      expect(prisma.workoutSession.update).not.toHaveBeenCalled();
      expect(prisma.workoutSessionLog.count).not.toHaveBeenCalled();
      expect(userQuestService.completeQuests).not.toHaveBeenCalled();
    });

    it('ends an active session with the XP and status calculated for it', async () => {
      const endedAt = new Date('2026-01-15T11:00:00Z');
      vi.useFakeTimers({ now: endedAt });

      const endedSession = {
        ...session,
        endedAt,
        status: WorkoutSessionStatus.partial,
        xpAwarded: 50,
      };

      prisma.workoutPlan.findUnique.mockResolvedValue(
        planWithExercises([{ targetSets: 3 }, { targetSets: 3 }]),
      );
      prisma.workoutSessionLog.count.mockResolvedValue(3);
      xpService.calculateSessionXp.mockReturnValue(50);
      prisma.workoutSession.findFirst.mockResolvedValue(session);
      prisma.workoutSession.update.mockResolvedValue(endedSession);

      await expect(service.end('u-1', 's-1')).resolves.toEqual(endedSession);

      expect(prisma.workoutSession.update).toHaveBeenCalledWith({
        where: { id: 's-1' },
        data: {
          endedAt,
          xpAwarded: 50,
          status: WorkoutSessionStatus.partial,
        },
      });
    });

    it('evaluates quests after the session is ended', async () => {
      const endedAt = new Date('2026-01-15T11:00:00Z');
      vi.useFakeTimers({ now: endedAt });

      prisma.workoutPlan.findUnique.mockResolvedValue(
        planWithExercises([{ targetSets: 3 }]),
      );
      prisma.workoutSessionLog.count.mockResolvedValue(3);
      xpService.calculateSessionXp.mockReturnValue(100);
      prisma.workoutSession.findFirst.mockResolvedValue(session);
      userQuestService.completeQuests.mockImplementation(async () => {
        expect(prisma.workoutSession.update).toHaveBeenCalled();
      });

      await service.end('u-1', 's-1');

      expect(userQuestService.completeQuests).toHaveBeenCalledWith('u-1');
    });
  });
});
