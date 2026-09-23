import { ConflictException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import {
  Prisma,
  type WorkoutPlanExercise,
  type WorkoutSession,
  type WorkoutSessionLog,
} from '../../../prisma/generated/client';
import { WorkoutSessionStatus } from '../../../prisma/generated/enums';
import { PrismaService } from '../../../prisma/prisma.service';
import { WorkoutSessionLogService } from './workout-session-log.service';

describe('WorkoutSessionLogService', () => {
  let service: WorkoutSessionLogService;

  const prisma = mockDeep<PrismaService>();

  const decimal = (value: number) => new Prisma.Decimal(value);

  const session: WorkoutSession = {
    id: 's-1',
    workoutPlanId: 'p-1',
    userId: 'u-1',
    startedAt: new Date('2026-01-15T10:00:00Z'),
    endedAt: null,
    status: WorkoutSessionStatus.active,
    xpAwarded: 0,
  };

  const planExercise: WorkoutPlanExercise = {
    id: 'wpe-1',
    workoutPlanId: 'p-1',
    exerciseId: 'ex-1',
    targetSets: 3,
    targetReps: null,
    targetDurationSeconds: null,
    restSeconds: 60,
    orderIndex: 1,
  };

  const log: WorkoutSessionLog = {
    id: 'l-1',
    workoutSessionId: 's-1',
    exerciseId: 'ex-1',
    setNumber: 1,
    reps: 10,
    weight: decimal(60),
    durationSeconds: null,
    restSeconds: 90,
    loggedAt: new Date('2026-01-15T10:00:00Z'),
  };

  beforeEach(() => {
    mockReset(prisma);
    service = new WorkoutSessionLogService(prisma);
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

    it('logs the next set of the exercise with Decimal weight converted', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(session);
      prisma.workoutPlanExercise.findFirst.mockResolvedValue(planExercise);
      prisma.workoutSessionLog.count.mockResolvedValue(0);
      prisma.workoutSessionLog.create.mockResolvedValue(log);

      await expect(service.completeSet('u-1', input)).resolves.toEqual({
        ...log,
        weight: 60,
      });

      expect(prisma.workoutSession.findFirst).toHaveBeenCalledWith({
        where: { id: 's-1', userId: 'u-1', endedAt: null },
        select: { id: true, workoutPlanId: true },
      });
      expect(prisma.workoutPlanExercise.findFirst).toHaveBeenCalledWith({
        where: { workoutPlanId: 'p-1', exerciseId: 'ex-1' },
        select: { targetSets: true, restSeconds: true },
      });
      expect(prisma.workoutSessionLog.count).toHaveBeenCalledWith({
        where: { workoutSessionId: 's-1', exerciseId: 'ex-1' },
      });
      expect(prisma.workoutSessionLog.create).toHaveBeenCalledWith({
        data: {
          workoutSessionId: 's-1',
          exerciseId: 'ex-1',
          setNumber: 1,
          reps: 10,
          weight: 60,
          durationSeconds: undefined,
          restSeconds: 90,
        },
      });
    });

    it('continues numbering from the sets already logged', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(session);
      prisma.workoutPlanExercise.findFirst.mockResolvedValue({
        ...planExercise,
        targetSets: 5,
      });
      prisma.workoutSessionLog.count.mockResolvedValue(2);
      prisma.workoutSessionLog.create.mockResolvedValue({
        ...log,
        setNumber: 3,
        reps: 8,
        weight: decimal(65),
      });

      await service.completeSet('u-1', { ...input, reps: 8, weight: 65 });

      expect(prisma.workoutSessionLog.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ setNumber: 3 }),
      });
    });

    it('keeps weight as null for bodyweight sets', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(session);
      prisma.workoutPlanExercise.findFirst.mockResolvedValue(planExercise);
      prisma.workoutSessionLog.count.mockResolvedValue(0);
      prisma.workoutSessionLog.create.mockResolvedValue({
        ...log,
        reps: 15,
        weight: null,
        durationSeconds: null,
        restSeconds: null,
      });

      await expect(
        service.completeSet('u-1', {
          ...input,
          weight: undefined,
          restSeconds: undefined,
        }),
      ).resolves.toEqual(
        expect.objectContaining({
          weight: null,
          reps: 15,
        }),
      );
    });

    it('throws NotFoundException when there is no active session', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(null);

      await expect(service.completeSet('u-1', input)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.workoutSessionLog.create).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when the exercise is not part of the plan', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(session);
      prisma.workoutPlanExercise.findFirst.mockResolvedValue(null);

      await expect(service.completeSet('u-1', input)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.workoutSessionLog.create).not.toHaveBeenCalled();
    });

    it('throws ConflictException when all target sets are already logged', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(session);
      prisma.workoutPlanExercise.findFirst.mockResolvedValue(planExercise);
      prisma.workoutSessionLog.count.mockResolvedValue(3);

      await expect(service.completeSet('u-1', input)).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(prisma.workoutSessionLog.create).not.toHaveBeenCalled();
    });

    it('converts a unique-constraint violation (P2002) into ConflictException', async () => {
      prisma.workoutSession.findFirst.mockResolvedValue(session);
      prisma.workoutPlanExercise.findFirst.mockResolvedValue(planExercise);
      prisma.workoutSessionLog.count.mockResolvedValue(0);

      const p2002 = new Prisma.PrismaClientKnownRequestError(
        'Unique constraint failed on the fields: (`workoutSessionId`,`exerciseId`,`setNumber`)',
        { code: 'P2002', clientVersion: '7.9.1' },
      );
      prisma.workoutSessionLog.create.mockRejectedValueOnce(p2002);

      await expect(service.completeSet('u-1', input)).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(prisma.workoutSessionLog.create).toHaveBeenCalledTimes(1);
    });
  });

  describe('findLastMetrics', () => {
    it('returns the latest logged metrics with Decimal weight converted', async () => {
      prisma.workoutSessionLog.findFirst.mockResolvedValue({
        ...log,
        weight: decimal(80),
        reps: 12,
        durationSeconds: 45,
      });

      await expect(
        service.findLastMetrics('u-1', {
          workoutPlanId: 'p-1',
          exerciseId: 'ex-1',
        }),
      ).resolves.toEqual({ weight: 80, reps: 12, durationSeconds: 45 });

      expect(prisma.workoutSessionLog.findFirst).toHaveBeenCalledWith({
        where: {
          exerciseId: 'ex-1',
          workoutSession: { userId: 'u-1', workoutPlanId: 'p-1' },
        },
        orderBy: { loggedAt: 'desc' },
        select: { weight: true, reps: true, durationSeconds: true },
      });
    });

    it('returns nulls when no previous log exists', async () => {
      prisma.workoutSessionLog.findFirst.mockResolvedValue(null);

      await expect(
        service.findLastMetrics('u-1', {
          workoutPlanId: 'p-1',
          exerciseId: 'ex-1',
        }),
      ).resolves.toEqual({ weight: null, reps: null, durationSeconds: null });
    });
  });

  describe('findManyBySessionIds', () => {
    it('returns logs for the given session ids ordered by loggedAt', async () => {
      prisma.workoutSessionLog.findMany.mockResolvedValue([log]);

      await expect(
        service.findManyBySessionIds(['s-1', 's-2']),
      ).resolves.toEqual([log]);

      expect(prisma.workoutSessionLog.findMany).toHaveBeenCalledWith({
        where: { workoutSessionId: { in: ['s-1', 's-2'] } },
        orderBy: [{ loggedAt: 'asc' }, { setNumber: 'asc' }],
      });
    });
  });
});
