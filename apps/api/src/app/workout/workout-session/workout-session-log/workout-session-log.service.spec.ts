import { ConflictException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import {
  Prisma,
  type WorkoutSessionLog,
} from '../../../prisma/generated/client';
import { PrismaService } from '../../../prisma/prisma.service';
import { WorkoutSessionLogService } from './workout-session-log.service';

describe('WorkoutSessionLogService', () => {
  let service: WorkoutSessionLogService;

  const prisma = mockDeep<PrismaService>();

  const decimal = (value: number) => new Prisma.Decimal(value);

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

  describe('create', () => {
    const input = {
      workoutSessionId: 's-1',
      exerciseId: 'ex-1',
      reps: 10,
      weight: 60,
      durationSeconds: undefined,
      restSeconds: 90,
    };

    it('creates the log with the given set number and converts the Decimal weight', async () => {
      prisma.workoutSessionLog.create.mockResolvedValue(log);

      await expect(service.create(input, 1)).resolves.toEqual({
        ...log,
        weight: 60,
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

    it('keeps weight as null for bodyweight sets', async () => {
      prisma.workoutSessionLog.create.mockResolvedValue({
        ...log,
        reps: 15,
        weight: null,
        durationSeconds: null,
        restSeconds: null,
      });

      await expect(
        service.create(
          { ...input, weight: undefined, restSeconds: undefined },
          1,
        ),
      ).resolves.toEqual(
        expect.objectContaining({
          weight: null,
          reps: 15,
        }),
      );
    });

    it('converts a unique-constraint violation (P2002) into ConflictException', async () => {
      const p2002 = new Prisma.PrismaClientKnownRequestError(
        'Unique constraint failed on the fields: (`workoutSessionId`,`exerciseId`,`setNumber`)',
        { code: 'P2002', clientVersion: '7.9.1' },
      );
      prisma.workoutSessionLog.create.mockRejectedValueOnce(p2002);

      await expect(service.create(input, 1)).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(prisma.workoutSessionLog.create).toHaveBeenCalledTimes(1);
    });

    it('rethrows unexpected errors', async () => {
      const error = new Error('db exploded');
      prisma.workoutSessionLog.create.mockRejectedValueOnce(error);

      await expect(service.create(input, 1)).rejects.toBe(error);
    });
  });

  describe('countBySession', () => {
    it('counts every log of the session', async () => {
      prisma.workoutSessionLog.count.mockResolvedValue(4);

      await expect(service.countBySession('s-1')).resolves.toBe(4);

      expect(prisma.workoutSessionLog.count).toHaveBeenCalledWith({
        where: { workoutSessionId: 's-1' },
      });
    });
  });

  describe('countBySessionAndExercise', () => {
    it('counts the logs of a single exercise within the session', async () => {
      prisma.workoutSessionLog.count.mockResolvedValue(2);

      await expect(
        service.countBySessionAndExercise('s-1', 'ex-1'),
      ).resolves.toBe(2);

      expect(prisma.workoutSessionLog.count).toHaveBeenCalledWith({
        where: { workoutSessionId: 's-1', exerciseId: 'ex-1' },
      });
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
