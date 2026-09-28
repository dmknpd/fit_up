import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from '../../../prisma/generated/client';
import { PrismaService } from '../../../prisma/prisma.service';
import {
  ExerciseLastMetricsInput,
  LogWorkoutSetInput,
} from './workout-session-log.input';

@Injectable()
export class WorkoutSessionLogService {
  constructor(private readonly prisma: PrismaService) {}

  async countBySession(workoutSessionId: string) {
    return this.prisma.workoutSessionLog.count({
      where: { workoutSessionId },
    });
  }

  async countBySessionAndExercise(
    workoutSessionId: string,
    exerciseId: string,
  ) {
    return this.prisma.workoutSessionLog.count({
      where: { workoutSessionId, exerciseId },
    });
  }

  async create(input: LogWorkoutSetInput, setNumber: number) {
    try {
      const log = await this.prisma.workoutSessionLog.create({
        data: {
          workoutSessionId: input.workoutSessionId,
          exerciseId: input.exerciseId,
          setNumber,
          reps: input.reps,
          weight: input.weight,
          durationSeconds: input.durationSeconds,
          restSeconds: input.restSeconds,
        },
      });

      return {
        ...log,
        weight: log.weight ? log.weight.toNumber() : null,
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          `Set ${setNumber} for this exercise is already logged`,
        );
      }
      throw error;
    }
  }

  async findLastMetrics(userId: string, input: ExerciseLastMetricsInput) {
    const { exerciseId, workoutPlanId } = input;

    const log = await this.prisma.workoutSessionLog.findFirst({
      where: {
        exerciseId,
        workoutSession: { userId, workoutPlanId },
      },
      orderBy: { loggedAt: 'desc' },
      select: { weight: true, reps: true, durationSeconds: true },
    });

    if (!log) {
      return { weight: null, reps: null, durationSeconds: null };
    }

    return {
      weight: log.weight ? log.weight.toNumber() : null,
      reps: log.reps ?? null,
      durationSeconds: log.durationSeconds ?? null,
    };
  }

  async findManyBySessionIds(ids: readonly string[]) {
    return await this.prisma.workoutSessionLog.findMany({
      where: { workoutSessionId: { in: [...ids] } },
      orderBy: [{ loggedAt: 'asc' }, { setNumber: 'asc' }],
    });
  }
}
