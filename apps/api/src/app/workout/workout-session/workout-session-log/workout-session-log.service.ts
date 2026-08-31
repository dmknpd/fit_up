import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { LogWorkoutSetInput } from './workout-session-log.input';
import { WorkoutSessionLog } from './workout-session-log.model';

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
        restSeconds: planExercise.restSeconds,
      },
    });

    return {
      ...log,
      weight: log.weight ? log.weight.toNumber() : null,
    };
  }

  async findLastWeight(userId: string, exerciseId: string) {
    const log = await this.prisma.workoutSessionLog.findFirst({
      where: {
        exerciseId,
        weight: { not: null },
        workoutSession: { userId },
      },
      orderBy: { loggedAt: 'desc' },
      select: { weight: true },
    });

    return log?.weight ? log.weight.toNumber() : null;
  }

  async findManyBySessionIds(
    ids: readonly string[],
  ): Promise<Map<string, WorkoutSessionLog[]>> {
    const logs = await this.prisma.workoutSessionLog.findMany({
      where: { workoutSessionId: { in: [...ids] } },
      orderBy: [{ loggedAt: 'asc' }, { setNumber: 'asc' }],
    });

    const logsBySession = new Map<string, WorkoutSessionLog[]>();

    for (const log of logs) {
      const serialized = {
        ...log,
        weight: log.weight ? log.weight.toNumber() : null,
      } as WorkoutSessionLog;

      const sessionLogs = logsBySession.get(log.workoutSessionId);
      if (sessionLogs) {
        sessionLogs.push(serialized);
      } else {
        logsBySession.set(log.workoutSessionId, [serialized]);
      }
    }

    return logsBySession;
  }
}
