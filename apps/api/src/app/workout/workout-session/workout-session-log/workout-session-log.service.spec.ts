import { ConflictException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import {
  Prisma,
  type WorkoutSessionLog,
} from '../../../prisma/generated/client';
import { PrismaService } from '../../../prisma/prisma.service';
import { WorkoutPlanService } from '../../workout-plan/workout-plan.service';
import { WorkoutSessionService } from '../workout-session.service';
import { WorkoutSessionLogService } from './workout-session-log.service';

describe('WorkoutSessionLogService', () => {
  let service: WorkoutSessionLogService;

  const prisma = mockDeep<PrismaService>();
  const workoutSessionService = mockDeep<WorkoutSessionService>();
  const workoutPlanService = mockDeep<WorkoutPlanService>();

  const decimal = (value: number) => new Prisma.Decimal(value);

  const sessionRef = {
    id: 's-1',
    workoutPlanId: 'p-1',
  };

  const planExerciseRef = {
    targetSets: 3,
    restSeconds: 60,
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
    mockReset(workoutSessionService);
    mockReset(workoutPlanService);
    service = new WorkoutSessionLogService(
      prisma,
      workoutSessionService,
      workoutPlanService,
    );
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
      workoutSessionService.findActiveByIdOrThrow.mockResolvedValue(sessionRef);
      workoutPlanService.findPlanExerciseOrThrow.mockResolvedValue(
        planExerciseRef,
      );
      prisma.workoutSessionLog.count.mockResolvedValue(0);
      prisma.workoutSessionLog.create.mockResolvedValue(log);

      await expect(service.completeSet('u-1', input)).resolves.toEqual({
        ...log,
        weight: 60,
      });

      expect(workoutSessionService.findActiveByIdOrThrow).toHaveBeenCalledWith(
        'u-1',
        's-1',
      );
      expect(workoutPlanService.findPlanExerciseOrThrow).toHaveBeenCalledWith(
        'p-1',
        'ex-1',
      );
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
      workoutSessionService.findActiveByIdOrThrow.mockResolvedValue(sessionRef);
      workoutPlanService.findPlanExerciseOrThrow.mockResolvedValue({
        ...planExerciseRef,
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
      workoutSessionService.findActiveByIdOrThrow.mockResolvedValue(sessionRef);
      workoutPlanService.findPlanExerciseOrThrow.mockResolvedValue(
        planExerciseRef,
      );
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
      workoutSessionService.findActiveByIdOrThrow.mockRejectedValue(
        new NotFoundException('Active workout session not found'),
      );

      await expect(service.completeSet('u-1', input)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(workoutPlanService.findPlanExerciseOrThrow).not.toHaveBeenCalled();
      expect(prisma.workoutSessionLog.create).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when the exercise is not part of the plan', async () => {
      workoutSessionService.findActiveByIdOrThrow.mockResolvedValue(sessionRef);
      workoutPlanService.findPlanExerciseOrThrow.mockRejectedValue(
        new NotFoundException('Exercise "ex-1" not found in this workout plan'),
      );

      await expect(service.completeSet('u-1', input)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.workoutSessionLog.create).not.toHaveBeenCalled();
    });

    it('throws ConflictException when all target sets are already logged', async () => {
      workoutSessionService.findActiveByIdOrThrow.mockResolvedValue(sessionRef);
      workoutPlanService.findPlanExerciseOrThrow.mockResolvedValue(
        planExerciseRef,
      );
      prisma.workoutSessionLog.count.mockResolvedValue(3);

      await expect(service.completeSet('u-1', input)).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(prisma.workoutSessionLog.create).not.toHaveBeenCalled();
    });

    it('converts a unique-constraint violation (P2002) into ConflictException', async () => {
      workoutSessionService.findActiveByIdOrThrow.mockResolvedValue(sessionRef);
      workoutPlanService.findPlanExerciseOrThrow.mockResolvedValue(
        planExerciseRef,
      );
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
