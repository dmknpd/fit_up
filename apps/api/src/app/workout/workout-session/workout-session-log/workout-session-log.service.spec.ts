import { ConflictException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Prisma } from '../../../prisma/generated/client';
import { PrismaService } from '../../../prisma/prisma.service';
import { WorkoutSessionLogService } from './workout-session-log.service';

describe('WorkoutSessionLogService', () => {
  let service: WorkoutSessionLogService;

  const prismaMock = {
    workoutSession: {
      findFirst: vi.fn(),
    },
    workoutPlanExercise: {
      findFirst: vi.fn(),
    },
    workoutSessionLog: {
      count: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
    },
  };

  const decimal = (value: number) => new Prisma.Decimal(value);

  const session = { id: 's-1', workoutPlanId: 'p-1' };

  const log = {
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
    vi.clearAllMocks();
    service = new WorkoutSessionLogService(
      prismaMock as unknown as PrismaService,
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
      prismaMock.workoutSession.findFirst.mockResolvedValue(session);
      prismaMock.workoutPlanExercise.findFirst.mockResolvedValue({
        targetSets: 3,
        restSeconds: 60,
      });
      prismaMock.workoutSessionLog.count.mockResolvedValue(0);
      prismaMock.workoutSessionLog.create.mockResolvedValue(log);

      await expect(service.completeSet('u-1', input)).resolves.toEqual({
        ...log,
        weight: 60,
      });

      expect(prismaMock.workoutSession.findFirst).toHaveBeenCalledWith({
        where: { id: 's-1', userId: 'u-1', endedAt: null },
        select: { id: true, workoutPlanId: true },
      });
      expect(prismaMock.workoutPlanExercise.findFirst).toHaveBeenCalledWith({
        where: { workoutPlanId: 'p-1', exerciseId: 'ex-1' },
        select: { targetSets: true, restSeconds: true },
      });
      expect(prismaMock.workoutSessionLog.count).toHaveBeenCalledWith({
        where: { workoutSessionId: 's-1', exerciseId: 'ex-1' },
      });
      expect(prismaMock.workoutSessionLog.create).toHaveBeenCalledWith({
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
      prismaMock.workoutSession.findFirst.mockResolvedValue(session);
      prismaMock.workoutPlanExercise.findFirst.mockResolvedValue({
        targetSets: 5,
        restSeconds: 60,
      });
      prismaMock.workoutSessionLog.count.mockResolvedValue(2);
      prismaMock.workoutSessionLog.create.mockResolvedValue({
        ...log,
        setNumber: 3,
        reps: 8,
        weight: decimal(65),
      });

      await service.completeSet('u-1', { ...input, reps: 8, weight: 65 });

      expect(prismaMock.workoutSessionLog.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ setNumber: 3 }),
      });
    });

    it('keeps weight as null for bodyweight sets', async () => {
      prismaMock.workoutSession.findFirst.mockResolvedValue(session);
      prismaMock.workoutPlanExercise.findFirst.mockResolvedValue({
        targetSets: 3,
        restSeconds: 60,
      });
      prismaMock.workoutSessionLog.count.mockResolvedValue(0);
      prismaMock.workoutSessionLog.create.mockResolvedValue({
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
      prismaMock.workoutSession.findFirst.mockResolvedValue(null);

      await expect(service.completeSet('u-1', input)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prismaMock.workoutSessionLog.create).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when the exercise is not part of the plan', async () => {
      prismaMock.workoutSession.findFirst.mockResolvedValue(session);
      prismaMock.workoutPlanExercise.findFirst.mockResolvedValue(null);

      await expect(service.completeSet('u-1', input)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prismaMock.workoutSessionLog.create).not.toHaveBeenCalled();
    });

    it('throws ConflictException when all target sets are already logged', async () => {
      prismaMock.workoutSession.findFirst.mockResolvedValue(session);
      prismaMock.workoutPlanExercise.findFirst.mockResolvedValue({
        targetSets: 3,
        restSeconds: 60,
      });
      prismaMock.workoutSessionLog.count.mockResolvedValue(3);

      await expect(service.completeSet('u-1', input)).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(prismaMock.workoutSessionLog.create).not.toHaveBeenCalled();
    });

    it('rejects the losing concurrent completeSet with ConflictException', async () => {
      prismaMock.workoutSession.findFirst.mockResolvedValue(session);
      prismaMock.workoutPlanExercise.findFirst.mockResolvedValue({
        targetSets: 3,
        restSeconds: 60,
      });

      let resolveCount!: (count: number) => void;
      const countPromise = new Promise<number>((resolve) => {
        resolveCount = resolve;
      });
      prismaMock.workoutSessionLog.count.mockReturnValue(countPromise);

      const insertedKeys = new Set<string>();
      prismaMock.workoutSessionLog.create.mockImplementation(
        async ({ data }) => {
          const key = `${data.workoutSessionId}:${data.exerciseId}:${data.setNumber}`;

          if (insertedKeys.has(key)) {
            throw new Prisma.PrismaClientKnownRequestError(
              'Unique constraint failed on the fields: (`workoutSessionId`,`exerciseId`,`setNumber`)',
              { code: 'P2002', clientVersion: '7.9.1' },
            );
          }

          insertedKeys.add(key);

          return {
            ...log,
            setNumber: data.setNumber,
            reps: data.reps,
            weight: decimal(data.weight),
            durationSeconds: data.durationSeconds ?? null,
            restSeconds: data.restSeconds ?? null,
          };
        },
      );

      const first = service.completeSet('u-1', input);
      const second = service.completeSet('u-1', input);

      await vi.waitFor(() => {
        expect(prismaMock.workoutSessionLog.count).toHaveBeenCalledTimes(2);
      });

      resolveCount(0);

      await expect(first).resolves.toMatchObject({ setNumber: 1 });
      await expect(second).rejects.toBeInstanceOf(ConflictException);
      expect(prismaMock.workoutSessionLog.create).toHaveBeenCalledTimes(2);
    });
  });

  describe('findLastMetrics', () => {
    it('returns the latest logged metrics with Decimal weight converted', async () => {
      prismaMock.workoutSessionLog.findFirst.mockResolvedValue({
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

      expect(prismaMock.workoutSessionLog.findFirst).toHaveBeenCalledWith({
        where: {
          exerciseId: 'ex-1',
          workoutSession: { userId: 'u-1', workoutPlanId: 'p-1' },
        },
        orderBy: { loggedAt: 'desc' },
        select: { weight: true, reps: true, durationSeconds: true },
      });
    });

    it('returns nulls when no previous log exists', async () => {
      prismaMock.workoutSessionLog.findFirst.mockResolvedValue(null);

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
      prismaMock.workoutSessionLog.findMany.mockResolvedValue([log]);

      await expect(
        service.findManyBySessionIds(['s-1', 's-2']),
      ).resolves.toEqual([log]);

      expect(prismaMock.workoutSessionLog.findMany).toHaveBeenCalledWith({
        where: { workoutSessionId: { in: ['s-1', 's-2'] } },
        orderBy: [{ loggedAt: 'asc' }, { setNumber: 'asc' }],
      });
    });
  });
});
