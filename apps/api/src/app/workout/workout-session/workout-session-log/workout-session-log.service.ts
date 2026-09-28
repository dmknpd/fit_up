import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from '../../../prisma/generated/client';
import { PrismaService } from '../../../prisma/prisma.service';
import { WorkoutPlanService } from '../../workout-plan/workout-plan.service';
import { WorkoutSessionService } from '../workout-session.service';
import {
  ExerciseLastMetricsInput,
  LogWorkoutSetInput,
} from './workout-session-log.input';

@Injectable()
export class WorkoutSessionLogService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly workoutSessionService: WorkoutSessionService,
    private readonly workoutPlanService: WorkoutPlanService,
  ) {}

  async completeSet(userId: string, input: LogWorkoutSetInput) {
    const session = await this.workoutSessionService.findActiveByIdOrThrow(
      userId,
      input.workoutSessionId,
    );

    const planExercise = await this.workoutPlanService.findPlanExerciseOrThrow(
      session.workoutPlanId,
      input.exerciseId,
    );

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
