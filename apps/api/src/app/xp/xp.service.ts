import { Injectable } from '@nestjs/common';
import { UserQuestService } from '../quest/user-quest/user-quest.service';
import { WorkoutSessionService } from '../workout/workout-session/workout-session.service';
import { XpLevelService } from './xp-level/xp-level.service';
import { XpProgress } from './xp.model';

@Injectable()
export class XpService {
  constructor(
    private readonly workoutSessionService: WorkoutSessionService,
    private readonly userQuestService: UserQuestService,
    private readonly xpLevelService: XpLevelService,
  ) {}

  async getTotalXp(userId: string): Promise<number> {
    const [workouts, quests] = await Promise.all([
      this.workoutSessionService.sumAwardedXp(userId),
      this.userQuestService.sumAwardedXp(userId),
    ]);

    return workouts + quests;
  }

  async getProgress(userId: string): Promise<XpProgress> {
    const currentXp = await this.getTotalXp(userId);
    const levelProgress = await this.xpLevelService.computeProgress(currentXp);

    return {
      currentXp,
      ...levelProgress,
    };
  }

  async getLevel(userId: string): Promise<number> {
    const { level } = await this.getProgress(userId);

    return level;
  }
}
