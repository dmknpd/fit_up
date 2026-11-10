import { ConflictException, NotFoundException } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { NotificationQueueService } from '../../queue/notification/notification-queue.service';
import { QuestQueueService } from '../../queue/quest/quest-queue.service';
import { Prisma } from '../../prisma/generated/client';
import { WorkoutSessionStatus } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { XpTransactionService } from '../../xp/xp-transaction/xp-transaction.service';
import { WorkoutPlanService } from '../workout-plan/workout-plan.service';
import { WorkoutSessionLogService } from './workout-session-log/workout-session-log.service';
import { WorkoutSessionService } from './workout-session.service';

describe('WorkoutSessionService', () => {
  let service: WorkoutSessionService;

  const prisma = mockDeep<PrismaService>();
  const workoutPlanService = mockDeep<WorkoutPlanService>();
  const workoutSessionLogService = mockDeep<WorkoutSessionLogService>();
  const questQueue = mockDeep<QuestQueueService>();
  const notificationQueue = mockDeep<NotificationQueueService>();
  const xpTransactionService = mockDeep<XpTransactionService>();

  const tx = mockDeep<Prisma.TransactionClient>();

  const session = {
    id: 's-1',
    userId: 'u-1',
    workoutPlanId: 'p-1',
    startedAt: new Date('2026-01-15T10:00:00Z'),
    endedAt: null,
    status: WorkoutSessionStatus.active,
  };

  // Shape returned by `findByIdOrThrow`, which also loads the plan title.
  const sessionWithPlan = {
    ...session,
    workoutPlan: { title: 'Full Body Blast' },
  };

  const loggedSet = {
    id: 'l-1',
    workoutSessionId: 's-1',
    exerciseId: 'ex-1',
    setNumber: 1,
    reps: 10,
    weight: 60,
    durationSeconds: null,
    restSeconds: 90,
    loggedAt: new Date('2026-01-15T10:00:00Z'),
  };

  const p2002 = new Prisma.PrismaClientKnownRequestError(
    'Unique constraint failed',
    { code: 'P2002', clientVersion: '7.9.1' },
  );

  beforeEach(() => {
    mockReset(prisma);
    mockReset(workoutPlanService);
    mockReset(workoutSessionLogService);
    mockReset(questQueue);
    mockReset(notificationQueue);
    mockReset(xpTransactionService);
    mockReset(tx);

    prisma.$transaction.mockImplementation((fn) =>
      (fn as (client: Prisma.TransactionClient) => Promise<unknown>)(tx),
    );

    service = new WorkoutSessionService(
      prisma,
      workoutPlanService,
      workoutSessionLogService,
      questQueue,
      notificationQueue,
      xpTransactionService,
    );
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('start', () => {
    it('starts a session when the workout plan exists', async () => {
      workoutPlanService.assertExists.mockResolvedValue(undefined);
      prisma.workoutSession.findFirst.mockResolvedValue(null);
      prisma.workoutSession.create.mockResolvedValue(session);

      await expect(
        service.start('u-1', { workoutPlanId: 'p-1' }),
      ).resolves.toEqual(session);

      expect(workoutPlanService.assertExists).toHaveBeenCalledWith('p-1');
      expect(prisma.workoutSession.create).toHaveBeenCalledWith({
        data: { userId: 'u-1', workoutPlanId: 'p-1' },
      });
      expect(questQueue.refill).toHaveBeenCalledWith('u-1');
    });

    it('returns the active session on a repeated start without validating the plan or creating a new one', async () => {
      const activeSession = { ...session, id: 's-active ' };

      prisma.workoutSession.findFirst.mockResolvedValue(activeSession);

      await expect(
        service.start('u-1', { workoutPlanId: 'p-1' }),
      ).resolves.toEqual(activeSession);

      expect(workoutPlanService.assertExists).not.toHaveBeenCalled();
      expect(prisma.workoutSession.create).not.toHaveBeenCalled();
      expect(questQueue.refill).not.toHaveBeenCalled();
    });

    it('returns the session that is already active when a concurrent start wins the race', async () => {
      const activeSession = { ...session, id: 's-active' };

      workoutPlanService.assertExists.mockResolvedValue(undefined);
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
      workoutPlanService.assertExists.mockResolvedValue(undefined);
      prisma.workoutSession.create.mockRejectedValue(p2002);
      prisma.workoutSession.findFirst.mockResolvedValue(null);

      await expect(service.start('u-1', { workoutPlanId: 'p-1' })).rejects.toBe(
        p2002,
      );
    });

    it('throws NotFoundException when the workout plan does not exist', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(null);
      workoutPlanService.assertExists.mockRejectedValue(
        new NotFoundException('WorkoutPlan with id "nope" not found'),
      );

      await expect(
        service.start('u-1', { workoutPlanId: 'nope' }),
      ).rejects.toBeInstanceOf(NotFoundException);

      expect(prisma.workoutSession.create).not.toHaveBeenCalled();
    });
  });

  describe('completeSet', () => {
    const input = {
      workoutSessionId: 's-1',
      exerciseId: 'ex-1',
      reps: 10,
      weight: 60,
      durationSeconds: undefined,
      restSeconds: 90,
    };

    const planExerciseRef = {
      targetSets: 3,
      restSeconds: 60,
    };

    it('logs the next set of the active session through the log service', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(session);
      workoutPlanService.findPlanExerciseOrThrow.mockResolvedValue(
        planExerciseRef,
      );
      workoutSessionLogService.countBySessionAndExercise.mockResolvedValue(0);
      workoutSessionLogService.create.mockResolvedValue(loggedSet);

      await expect(service.completeSet('u-1', input)).resolves.toEqual(
        loggedSet,
      );

      expect(prisma.workoutSession.findFirst).toHaveBeenCalledWith({
        where: { id: 's-1', userId: 'u-1', endedAt: null },
        select: { id: true, workoutPlanId: true },
      });
      expect(workoutPlanService.findPlanExerciseOrThrow).toHaveBeenCalledWith(
        'p-1',
        'ex-1',
      );
      expect(
        workoutSessionLogService.countBySessionAndExercise,
      ).toHaveBeenCalledWith('s-1', 'ex-1');
      expect(workoutSessionLogService.create).toHaveBeenCalledWith(input, 1);
    });

    it('continues numbering from the sets already logged', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(session);
      workoutPlanService.findPlanExerciseOrThrow.mockResolvedValue({
        ...planExerciseRef,
        targetSets: 5,
      });
      workoutSessionLogService.countBySessionAndExercise.mockResolvedValue(2);
      workoutSessionLogService.create.mockResolvedValue({
        ...loggedSet,
        setNumber: 3,
      });

      await service.completeSet('u-1', { ...input, reps: 8, weight: 65 });

      expect(workoutSessionLogService.create).toHaveBeenCalledWith(
        expect.objectContaining({ reps: 8, weight: 65 }),
        3,
      );
    });

    it('throws NotFoundException when there is no active session', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(null);

      await expect(service.completeSet('u-1', input)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(workoutPlanService.findPlanExerciseOrThrow).not.toHaveBeenCalled();
      expect(workoutSessionLogService.create).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when the exercise is not part of the plan', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(session);
      workoutPlanService.findPlanExerciseOrThrow.mockRejectedValue(
        new NotFoundException('Exercise "ex-1" not found in this workout plan'),
      );

      await expect(service.completeSet('u-1', input)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(workoutSessionLogService.create).not.toHaveBeenCalled();
    });

    it('throws ConflictException when all target sets are already logged', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(session);
      workoutPlanService.findPlanExerciseOrThrow.mockResolvedValue(
        planExerciseRef,
      );
      workoutSessionLogService.countBySessionAndExercise.mockResolvedValue(3);

      await expect(service.completeSet('u-1', input)).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(workoutSessionLogService.create).not.toHaveBeenCalled();
    });

    it('propagates the conflict raised by the log service', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(session);
      workoutPlanService.findPlanExerciseOrThrow.mockResolvedValue(
        planExerciseRef,
      );
      workoutSessionLogService.countBySessionAndExercise.mockResolvedValue(0);
      workoutSessionLogService.create.mockRejectedValue(
        new ConflictException('Set 1 for this exercise is already logged'),
      );

      await expect(service.completeSet('u-1', input)).rejects.toBeInstanceOf(
        ConflictException,
      );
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

  describe('findByIdOrThrow', () => {
    it('returns the session scoped to the user with the plan title and the ledger XP', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue({
        ...sessionWithPlan,
        xpTransaction: { amount: 50 },
      } as never);

      await expect(service.findByIdOrThrow('u-1', 's-1')).resolves.toEqual({
        ...sessionWithPlan,
        xpAwarded: 50,
      });

      expect(prisma.workoutSession.findFirst).toHaveBeenCalledWith({
        where: { id: 's-1', userId: 'u-1' },
        include: {
          workoutPlan: { select: { title: true } },
          xpTransaction: { select: { amount: true } },
        },
      });
    });

    it('reports zero XP for a session without a ledger entry', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue({
        ...sessionWithPlan,
        xpTransaction: null,
      } as never);

      await expect(service.findByIdOrThrow('u-1', 's-1')).resolves.toEqual({
        ...sessionWithPlan,
        xpAwarded: 0,
      });
    });

    it('throws NotFoundException when the session is not found', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(null);

      await expect(
        service.findByIdOrThrow('u-1', 'nope'),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('findPaginated', () => {
    it('returns finished sessions with pagination metadata', async () => {
      prisma.workoutSession.findMany.mockResolvedValue([
        { ...session, xpTransaction: { amount: 80 } },
      ] as never);
      prisma.workoutSession.count.mockResolvedValue(25);
      const pagination: PaginationArgs = { page: 2, limit: 10 };

      await expect(service.findPaginated('u-1', pagination)).resolves.toEqual({
        items: [{ ...session, xpAwarded: 80 }],
        pagination: { page: 2, limit: 10, totalCount: 25, totalPages: 3 },
      });

      expect(prisma.workoutSession.findMany).toHaveBeenCalledWith({
        where: { userId: 'u-1', endedAt: { not: null } },
        skip: 10,
        take: 10,
        orderBy: { startedAt: 'desc' },
        include: { xpTransaction: { select: { amount: true } } },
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
      workoutPlanService.findProgressTargetsOrThrow.mockResolvedValue({
        xpReward: 100,
        totalTargetSets: 3,
      });
      workoutSessionLogService.countBySession.mockResolvedValue(5);

      await expect(service.calculateProgress('p-1', 's-1')).resolves.toEqual({
        xpAwarded: 100,
        status: WorkoutSessionStatus.completed,
      });

      expect(
        workoutPlanService.findProgressTargetsOrThrow,
      ).toHaveBeenCalledWith('p-1');
      expect(workoutSessionLogService.countBySession).toHaveBeenCalledWith(
        's-1',
      );
    });

    it('reports a partial session when only some target sets are logged', async () => {
      workoutPlanService.findProgressTargetsOrThrow.mockResolvedValue({
        xpReward: 100,
        totalTargetSets: 6,
      });
      workoutSessionLogService.countBySession.mockResolvedValue(3);

      await expect(service.calculateProgress('p-1', 's-1')).resolves.toEqual({
        xpAwarded: 50,
        status: WorkoutSessionStatus.partial,
      });
    });

    it('reports an aborted session when nothing was logged', async () => {
      workoutPlanService.findProgressTargetsOrThrow.mockResolvedValue({
        xpReward: 100,
        totalTargetSets: 3,
      });
      workoutSessionLogService.countBySession.mockResolvedValue(0);

      await expect(service.calculateProgress('p-1', 's-1')).resolves.toEqual({
        xpAwarded: 0,
        status: WorkoutSessionStatus.aborted,
      });
    });

    it('throws NotFoundException when the workout plan is gone', async () => {
      workoutPlanService.findProgressTargetsOrThrow.mockRejectedValue(
        new NotFoundException('WorkoutPlan with id "p-1" not found'),
      );
      workoutSessionLogService.countBySession.mockResolvedValue(2);

      await expect(
        service.calculateProgress('p-1', 's-1'),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('reports an aborted session when the plan has no exercises', async () => {
      workoutPlanService.findProgressTargetsOrThrow.mockResolvedValue({
        xpReward: 100,
        totalTargetSets: 0,
      });
      workoutSessionLogService.countBySession.mockResolvedValue(0);

      await expect(service.calculateProgress('p-1', 's-1')).resolves.toEqual({
        xpAwarded: 0,
        status: WorkoutSessionStatus.aborted,
      });
    });
  });

  describe('findCompletedSince', () => {
    const since = new Date('2026-01-15T00:00:00Z');

    it('selects the progress inputs of every completed session since the given moment', async () => {
      const sessions = [
        {
          endedAt: new Date('2026-01-15T10:00:00Z'),
          workoutPlanId: 'p-1',
          logs: [{ exerciseId: 'ex-1', durationSeconds: 45 }],
        },
      ];
      prisma.workoutSession.findMany.mockResolvedValue(sessions as never);

      await expect(service.findCompletedSince('u-1', since)).resolves.toEqual(
        sessions,
      );

      expect(prisma.workoutSession.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          status: WorkoutSessionStatus.completed,
          endedAt: { gte: since },
        },
        select: {
          endedAt: true,
          workoutPlanId: true,
          logs: { select: { exerciseId: true, durationSeconds: true } },
        },
      });
    });
  });

  describe('end', () => {
    it('throws NotFoundException when the session is not found', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(null);

      await expect(service.end('u-1', 'nope')).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(tx.workoutSession.update).not.toHaveBeenCalled();
    });

    it('returns the session as-is when it is already ended', async () => {
      const endedAt = new Date('2026-01-15T11:00:00Z');
      const endedSession = { ...session, endedAt };
      prisma.workoutSession.findFirst.mockResolvedValue({
        ...endedSession,
        xpTransaction: { amount: 50 },
      } as never);

      await expect(service.end('u-1', 's-1')).resolves.toEqual({
        ...endedSession,
        xpAwarded: 50,
      });

      expect(tx.workoutSession.update).not.toHaveBeenCalled();
      expect(workoutSessionLogService.countBySession).not.toHaveBeenCalled();
      expect(questQueue.complete).not.toHaveBeenCalled();
      expect(notificationQueue.workoutSessionCompleted).not.toHaveBeenCalled();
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

      workoutPlanService.findProgressTargetsOrThrow.mockResolvedValue({
        xpReward: 100,
        totalTargetSets: 6,
      });
      workoutSessionLogService.countBySession.mockResolvedValue(3);
      prisma.workoutSession.findFirst.mockResolvedValue(sessionWithPlan);
      tx.workoutSession.update.mockResolvedValue(endedSession);

      await expect(service.end('u-1', 's-1')).resolves.toEqual(endedSession);

      expect(tx.workoutSession.update).toHaveBeenCalledWith({
        where: { id: 's-1', userId: 'u-1', endedAt: null },
        data: {
          endedAt,
          status: WorkoutSessionStatus.partial,
        },
      });
      expect(notificationQueue.workoutSessionCompleted).toHaveBeenCalledWith({
        userId: 'u-1',
        name: 'Full Body Blast',
        status: WorkoutSessionStatus.partial,
        xpReward: 50,
      });
      expect(xpTransactionService.awardForSession).toHaveBeenCalledWith(
        { userId: 'u-1', amount: 50, workoutSessionId: 's-1' },
        tx,
      );
      expect(questQueue.complete).toHaveBeenCalledWith('u-1');
    });

    it('does not notify when the session was aborted before the first set', async () => {
      const endedAt = new Date('2026-01-15T11:00:00Z');
      vi.useFakeTimers({ now: endedAt });

      workoutPlanService.findProgressTargetsOrThrow.mockResolvedValue({
        xpReward: 100,
        totalTargetSets: 3,
      });
      workoutSessionLogService.countBySession.mockResolvedValue(0);
      prisma.workoutSession.findFirst.mockResolvedValue(sessionWithPlan);
      tx.workoutSession.update.mockResolvedValue({
        ...session,
        endedAt,
        status: WorkoutSessionStatus.aborted,
      });

      await service.end('u-1', 's-1');

      expect(notificationQueue.workoutSessionCompleted).not.toHaveBeenCalled();
      expect(xpTransactionService.awardForSession).not.toHaveBeenCalled();
      expect(questQueue.complete).toHaveBeenCalledWith('u-1');
    });

    it('skips side effects when a concurrent call already ended the session', async () => {
      const endedAt = new Date('2026-01-15T11:00:00Z');
      vi.useFakeTimers({ now: endedAt });

      const endedSession = {
        ...sessionWithPlan,
        endedAt,
        status: WorkoutSessionStatus.partial,
        xpAwarded: 50,
      };
      const recordNotFound = new Prisma.PrismaClientKnownRequestError(
        'Record to update not found.',
        { code: 'P2025', clientVersion: '7.9.1' },
      );

      workoutPlanService.findProgressTargetsOrThrow.mockResolvedValue({
        xpReward: 100,
        totalTargetSets: 6,
      });
      workoutSessionLogService.countBySession.mockResolvedValue(3);
      prisma.workoutSession.findFirst
        .mockResolvedValueOnce(sessionWithPlan)
        .mockResolvedValueOnce({
          ...endedSession,
          xpTransaction: { amount: 50 },
        } as never);
      tx.workoutSession.update.mockRejectedValue(recordNotFound);

      await expect(service.end('u-1', 's-1')).resolves.toEqual(endedSession);

      expect(notificationQueue.workoutSessionCompleted).not.toHaveBeenCalled();
      expect(xpTransactionService.awardForSession).not.toHaveBeenCalled();
      expect(questQueue.complete).not.toHaveBeenCalled();
    });

    it('does not award XP when the plan reward is zero', async () => {
      vi.useFakeTimers({ now: new Date('2026-01-15T11:00:00Z') });

      workoutPlanService.findProgressTargetsOrThrow.mockResolvedValue({
        xpReward: 0,
        totalTargetSets: 3,
      });
      workoutSessionLogService.countBySession.mockResolvedValue(3);
      prisma.workoutSession.findFirst.mockResolvedValue(sessionWithPlan);
      tx.workoutSession.update.mockResolvedValue({
        ...session,
        endedAt: new Date('2026-01-15T11:00:00Z'),
        status: WorkoutSessionStatus.completed,
      });

      await service.end('u-1', 's-1');

      expect(xpTransactionService.awardForSession).not.toHaveBeenCalled();
    });
  });
});
