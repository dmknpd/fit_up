import { Injectable, NotFoundException } from '@nestjs/common';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { isUniqueConstraintViolation } from '../../../common/utils/prisma-error';
import { PrismaService } from '../../prisma/prisma.service';
import { UserQuestService } from '../../quest/user-quest/user-quest.service';
import { StartWorkoutSessionInput } from './workout-session.input';
import { WorkoutSession } from './workout-session.model';

@Injectable()
export class WorkoutSessionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly userQuestService: UserQuestService,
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

  async findOne(userId: string, id: string) {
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
    const session = await this.prisma.workoutSession.findFirst({
      where: { id, userId },
      select: { id: true, endedAt: true, workoutPlanId: true },
    });

    if (!session) {
      throw new NotFoundException(`WorkoutSession with id "${id}" not found`);
    }

    if (session.endedAt) {
      return this.findOne(userId, id);
    }

    const xpAwarded = await this.calculateXpAward(session.workoutPlanId, id);

    const updated = await this.prisma.workoutSession.update({
      where: { id },
      data: { endedAt: new Date(), xpAwarded },
    });

    return updated;
  }

  async xpProgress(session: WorkoutSession) {
    return this.calculateXpAward(session.workoutPlanId, session.id);
  }

  async getTotalXp(userId: string) {
    const aggregate = await this.prisma.workoutSession.aggregate({
      where: { userId, endedAt: { not: null } },
      _sum: { xpAwarded: true },
    });

    return aggregate._sum.xpAwarded ?? 0;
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

  private async calculateXpAward(
    workoutPlanId: string,
    workoutSessionId: string,
  ) {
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

    if (!plan) {
      return 0;
    }

    const totalTargetSets = plan.exercises.reduce(
      (sum, exercise) => sum + exercise.targetSets,
      0,
    );

    if (totalTargetSets <= 0) {
      return 0;
    }

    return Math.min(
      plan.xpReward,
      Math.floor((plan.xpReward * completedSets) / totalTargetSets),
    );
  }
}
