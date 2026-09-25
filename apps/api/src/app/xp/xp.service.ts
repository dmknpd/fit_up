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

  calculateSessionXp(
    xpReward: number,
    completedSets: number,
    totalTargetSets: number,
  ): number {
    if (totalTargetSets <= 0) {
      return 0;
    }

    return Math.min(
      xpReward,
      Math.floor((xpReward * completedSets) / totalTargetSets),
    );
  }
}
