import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../../../prisma/generated/client';
import { PrismaService } from '../../../prisma/prisma.service';
import {
  ExerciseLastMetricsInput,
  LogWorkoutSetInput,
} from './workout-session-log.input';

@Injectable()
export class WorkoutSessionLogService {
  constructor(private readonly prisma: PrismaService) {}

  async completeSet(userId: string, input: LogWorkoutSetInput) {
    const session = await this.prisma.workoutSession.findFirst({
      where: { id: input.workoutSessionId, userId, endedAt: null },
      select: { id: true, workoutPlanId: true },
    });

    if (!session) {
      throw new NotFoundException('Active workout session not found');
    }

    const planExercise = await this.prisma.workoutPlanExercise.findFirst({
      where: {
        workoutPlanId: session.workoutPlanId,
        exerciseId: input.exerciseId,
      },
      select: { targetSets: true, restSeconds: true },
    });

    if (!planExercise) {
      throw new NotFoundException(
        `Exercise "${input.exerciseId}" not found in this workout plan`,
      );
    }

    const setCount = await this.prisma.workoutSessionLog.count({
      where: {
        workoutSessionId: session.id,
        exerciseId: input.exerciseId,
      },
    });

    const setNumber = setCount + 1;

    if (setNumber > planExercise.targetSets) {
      throw new ConflictException(
        `All ${planExercise.targetSets} sets for this exercise are already logged`,
      );
    }

    try {
      const log = await this.prisma.workoutSessionLog.create({
        data: {
          workoutSessionId: session.id,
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
