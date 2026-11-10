import { Injectable } from '@nestjs/common';
import { XpLevelService } from './xp-level/xp-level.service';
import { XpTransactionService } from './xp-transaction/xp-transaction.service';
import { XpProgress } from './xp.model';

@Injectable()
export class XpService {
  constructor(
    private readonly xpTransactionService: XpTransactionService,
    private readonly xpLevelService: XpLevelService,
  ) {}

  async getProgress(userId: string): Promise<XpProgress> {
    const currentXp = await this.xpTransactionService.getTotalXp(userId);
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
