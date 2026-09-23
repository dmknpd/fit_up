import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { XpLevelService } from './xp-level/xp-level.service';
import { CharacterXpProgress } from './xp.model';

@Injectable()
export class XpService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly xpLevelService: XpLevelService,
  ) {}

  async getTotalXp(userId: string): Promise<number> {
    const [workouts, quests] = await Promise.all([
      this.prisma.workoutSession.aggregate({
        where: { userId, endedAt: { not: null } },
        _sum: { xpAwarded: true },
      }),
      this.prisma.userQuest.aggregate({
        where: { userId, completedAt: { not: null } },
        _sum: { xpAwarded: true },
      }),
    ]);

    return (workouts._sum.xpAwarded ?? 0) + (quests._sum.xpAwarded ?? 0);
  }

  async getProgress(userId: string): Promise<CharacterXpProgress> {
    const currentXp = await this.getTotalXp(userId);
    const levelProgress = await this.xpLevelService.computeProgress(currentXp);

    return {
      currentXp,
      ...levelProgress,
    };
  }

  async calculateSessionXp(
    workoutPlanId: string,
    workoutSessionId: string,
  ): Promise<number> {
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
