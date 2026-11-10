import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import {
  isUniqueConstraintViolation,
  isRecordNotFound,
} from '../../../common/utils/prisma-error';
import { NotificationQueueService } from '../../queue/notification/notification-queue.service';
import { QuestQueueService } from '../../queue/quest/quest-queue.service';
import { Prisma } from '../../prisma/generated/client';
import { WorkoutSessionStatus } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { calculateSessionXp } from '../../xp/xp.utils';
import { XpTransactionService } from '../../xp/xp-transaction/xp-transaction.service';
import { WorkoutPlanService } from '../workout-plan/workout-plan.service';
import { LogWorkoutSetInput } from './workout-session-log/workout-session-log.input';
import { WorkoutSessionLogService } from './workout-session-log/workout-session-log.service';
import { StartWorkoutSessionInput } from './workout-session.input';

@Injectable()
export class WorkoutSessionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly workoutPlanService: WorkoutPlanService,
    private readonly workoutSessionLogService: WorkoutSessionLogService,
    private readonly questQueue: QuestQueueService,
    private readonly notificationQueue: NotificationQueueService,
    private readonly xpTransactionService: XpTransactionService,
  ) {}

  async start(userId: string, input: StartWorkoutSessionInput) {
    const active = await this.findActive(userId);
    if (active) return active;

    await this.workoutPlanService.assertExists(input.workoutPlanId);

    // Tops up free quest slots so the user always has quests to work on
    await this.questQueue.refill(userId);

    return this.createSession(userId, input.workoutPlanId);
  }

  async completeSet(userId: string, input: LogWorkoutSetInput) {
    const session = await this.findActiveByIdOrThrow(
      userId,
      input.workoutSessionId,
    );

    const planExercise = await this.workoutPlanService.findPlanExerciseOrThrow(
      session.workoutPlanId,
      input.exerciseId,
    );

    const setCount =
      await this.workoutSessionLogService.countBySessionAndExercise(
        session.id,
        input.exerciseId,
      );

    const setNumber = setCount + 1;

    if (setNumber > planExercise.targetSets) {
      throw new ConflictException(
        `All ${planExercise.targetSets} sets for this exercise are already logged`,
      );
    }

    return this.workoutSessionLogService.create(input, setNumber);
  }

  private async findActiveByIdOrThrow(userId: string, id: string) {
    const session = await this.prisma.workoutSession.findFirst({
      where: { id, userId, endedAt: null },
      select: { id: true, workoutPlanId: true },
    });

    if (!session) {
      throw new NotFoundException('Active workout session not found');
    }

    return session;
  }

  async findActive(userId: string) {
    return this.prisma.workoutSession.findFirst({
      where: { userId, endedAt: null },
      orderBy: { startedAt: 'desc' },
    });
  }

  async findByIdOrThrow(userId: string, id: string) {
    const session = await this.prisma.workoutSession.findFirst({
      where: { id, userId },
      include: {
        workoutPlan: { select: { title: true } },
        xpTransaction: { select: { amount: true } },
      },
    });

    if (!session) {
      throw new NotFoundException(`WorkoutSession with id "${id}" not found`);
    }

    return this.attachXpAwarded(session);
  }

  async findPaginated(userId: string, input: PaginationArgs) {
    const { page, limit } = input;

    const skip = (page - 1) * limit;

    const [items, totalCount] = await Promise.all([
      this.prisma.workoutSession.findMany({
        where: { userId, endedAt: { not: null } },
        skip,
        take: limit,
        orderBy: { startedAt: 'desc' },
        include: { xpTransaction: { select: { amount: true } } },
      }),
      this.prisma.workoutSession.count({
        where: { userId, endedAt: { not: null } },
      }),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return {
      items: items.map((session) => this.attachXpAwarded(session)),
      pagination: { page, limit, totalCount, totalPages },
    };
  }

  // The ledger is the only source of the awarded XP, so it replaces the column
  private attachXpAwarded<
    T extends { xpTransaction: { amount: number } | null },
  >(session: T) {
    const { xpTransaction, ...rest } = session;

    return { ...rest, xpAwarded: xpTransaction?.amount ?? 0 };
  }

  async findCompletedSince(userId: string, since: Date) {
    return this.prisma.workoutSession.findMany({
      where: {
        userId,
        status: WorkoutSessionStatus.completed,
        endedAt: { gte: since },
      },
      select: {
        endedAt: true,
        workoutPlanId: true,
        logs: { select: { exerciseId: true, durationSeconds: true } },
      },
    });
  }

  async end(userId: string, id: string) {
    const session = await this.findByIdOrThrow(userId, id);

    if (session.endedAt) return session;

    const { xpAwarded, status } = await this.calculateProgress(
      session.workoutPlanId,
      id,
    );

    const updated = await this.prisma.$transaction(async (tx) => {
      const ended = await this.endOnce(
        userId,
        id,
        { endedAt: new Date(), status },
        tx,
      );

      if (!ended) return null;

      // Aborted sessions and zero-reward plans award no XP
      if (xpAwarded > 0) {
        await this.xpTransactionService.awardForSession(
          { userId, amount: xpAwarded, workoutSessionId: id },
          tx,
        );
      }

      return ended;
    });

    // Lost the race: the concurrent call owns the side effects
    if (!updated) return this.findByIdOrThrow(userId, id);

    // Skip notifications for aborted sessions.
    if (status !== WorkoutSessionStatus.aborted) {
      await this.notificationQueue.workoutSessionCompleted({
        userId,
        name: session.workoutPlan.title,
        status,
        xpReward: xpAwarded,
      });
    }

    // Checks quest progress and closes the quests that are now complete
    await this.questQueue.complete(userId);

    return { ...updated, xpAwarded };
  }

  private async endOnce(
    userId: string,
    id: string,
    data: { endedAt: Date; status: WorkoutSessionStatus },
    tx: Prisma.TransactionClient,
  ) {
    try {
      return await tx.workoutSession.update({
        where: { id, userId, endedAt: null },
        data,
      });
    } catch (error) {
      if (!isRecordNotFound(error)) throw error;

      return null;
    }
  }

  async calculateProgress(workoutPlanId: string, workoutSessionId: string) {
    const [targets, completedSets] = await Promise.all([
      this.workoutPlanService.findProgressTargetsOrThrow(workoutPlanId),
      this.workoutSessionLogService.countBySession(workoutSessionId),
    ]);

    const xpAwarded = calculateSessionXp(
      targets.xpReward,
      completedSets,
      targets.totalTargetSets,
    );

    const status = this.resolveStatus(completedSets, targets.totalTargetSets);

    return {
      xpAwarded,
      status,
    };
  }

  private resolveStatus(completedSets: number, totalTargetSets: number) {
    if (completedSets === 0) {
      return WorkoutSessionStatus.aborted;
    }

    if (totalTargetSets <= 0 || completedSets < totalTargetSets) {
      return WorkoutSessionStatus.partial;
    }

    return WorkoutSessionStatus.completed;
  }

  private async createSession(userId: string, workoutPlanId: string) {
    try {
      return await this.prisma.workoutSession.create({
        data: { userId, workoutPlanId },
      });
    } catch (error) {
      if (!isUniqueConstraintViolation(error)) throw error;

      const active = await this.findActive(userId);
      if (active) return active;

      throw error;
    }
  }
}
