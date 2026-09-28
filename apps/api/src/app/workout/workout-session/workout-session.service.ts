import { Injectable, NotFoundException } from '@nestjs/common';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { isUniqueConstraintViolation } from '../../../common/utils/prisma-error';
import { WorkoutSessionStatus } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { UserQuestService } from '../../quest/user-quest/user-quest.service';
import { XpService } from '../../xp/xp.service';
import { StartWorkoutSessionInput } from './workout-session.input';

@Injectable()
export class WorkoutSessionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly userQuestService: UserQuestService,
    private readonly xpService: XpService,
  ) {}

  async start(userId: string, input: StartWorkoutSessionInput) {
    const active = await this.findActive(userId);
    if (active) return active;

    const plan = await this.prisma.workoutPlan.findUnique({
      where: { id: input.workoutPlanId, deletedAt: null },
      select: { id: true },
    });

    if (!plan) {
      throw new NotFoundException(
        `WorkoutPlan with id "${input.workoutPlanId}" not found`,
      );
    }

    // Assign quests before the session starts so the workout can count towards them
    await this.userQuestService.refillQuestSlots(userId);

    return this.createSession(userId, input.workoutPlanId);
  }

  async findActiveByIdOrThrow(userId: string, id: string) {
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
    const session = await this.prisma.workoutSession.findFirst({
      where: { userId, endedAt: null },
      orderBy: { startedAt: 'desc' },
    });

    if (!session) {
      return null;
    }

    return session;
  }

  async findOneOrThrow(userId: string, id: string) {
    const session = await this.prisma.workoutSession.findFirst({
      where: { id, userId },
    });

    if (!session) {
      throw new NotFoundException(`WorkoutSession with id "${id}" not found`);
    }

    return session;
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
      }),
      this.prisma.workoutSession.count({
        where: { userId, endedAt: { not: null } },
      }),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return {
      items,
      pagination: { page, limit, totalCount, totalPages },
    };
  }

  async end(userId: string, id: string) {
    const session = await this.findOneOrThrow(userId, id);

    if (session.endedAt) return session;

    const { xpAwarded, status } = await this.calculateProgress(
      session.workoutPlanId,
      id,
    );

    const endedAt = new Date();

    const updated = await this.prisma.workoutSession.update({
      where: { id },
      data: { endedAt, xpAwarded, status },
    });

    // Close quests this workout completes
    await this.userQuestService.completeQuests(userId);

    return updated;
  }

  async calculateProgress(
    workoutPlanId: string,
    workoutSessionId: string,
  ): Promise<{ xpAwarded: number; status: WorkoutSessionStatus }> {
    const [plan, completedSets] = await Promise.all([
      this.prisma.workoutPlan.findUnique({
        where: { id: workoutPlanId },
        select: {
          xpReward: true,
          exercises: { select: { targetSets: true } },
        },
      }),
      this.prisma.workoutSessionLog.count({
        where: { workoutSessionId },
      }),
    ]);

    const totalTargetSets =
      plan?.exercises.reduce((sum, exercise) => sum + exercise.targetSets, 0) ??
      0;

    const xpAwarded = this.xpService.calculateSessionXp(
      plan?.xpReward ?? 0,
      completedSets,
      totalTargetSets,
    );

    const status = this.resolveStatus(completedSets, totalTargetSets);

    return {
      xpAwarded,
      status,
    };
  }

  private resolveStatus(
    completedSets: number,
    totalTargetSets: number,
  ): WorkoutSessionStatus {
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
