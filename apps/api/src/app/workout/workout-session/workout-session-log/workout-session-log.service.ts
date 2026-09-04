import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { LogWorkoutSetInput } from './workout-session-log.input';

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
  }

  async findLastWeight(
    userId: string,
    exerciseId: string,
    workoutPlanId: string,
  ) {
    const log = await this.prisma.workoutSessionLog.findFirst({
      where: {
        exerciseId,
        workoutSession: { userId, workoutPlanId },
      },
      orderBy: { loggedAt: 'desc' },
      select: { weight: true },
    });

    return log?.weight ? log.weight.toNumber() : null;
  }

  async findLastDuration(
    userId: string,
    exerciseId: string,
    workoutPlanId: string,
  ) {
    const log = await this.prisma.workoutSessionLog.findFirst({
      where: {
        exerciseId,
        workoutSession: { userId, workoutPlanId },
      },
      orderBy: { loggedAt: 'desc' },
      select: { durationSeconds: true },
    });

    return log?.durationSeconds ?? null;
  }

  async findLastReps(
    userId: string,
    exerciseId: string,
    workoutPlanId: string,
  ) {
    const log = await this.prisma.workoutSessionLog.findFirst({
      where: {
        exerciseId,
        workoutSession: { userId, workoutPlanId },
      },
      orderBy: { loggedAt: 'desc' },
      select: { reps: true },
    });

    return log?.reps ?? null;
  }

  async findManyBySessionIds(ids: readonly string[]) {
    return await this.prisma.workoutSessionLog.findMany({
      where: { workoutSessionId: { in: [...ids] } },
      orderBy: [{ loggedAt: 'asc' }, { setNumber: 'asc' }],
    });
  }
}
