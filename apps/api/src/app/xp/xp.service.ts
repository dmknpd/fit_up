import { Injectable } from '@nestjs/common';
import type { Prisma } from '../prisma/generated/client';
import { LevelRewardService } from '../level-reward/level-reward.service';
import { XpLevelService } from './xp-level/xp-level.service';
import { XpTransactionService } from './xp-transaction/xp-transaction.service';
import type {
  AwardQuestXpInput,
  AwardSessionXpInput,
} from './xp-transaction/xp-transaction.types';
import { XpProgress } from './xp.model';

@Injectable()
export class XpService {
  constructor(
    private readonly xpTransactionService: XpTransactionService,
    private readonly xpLevelService: XpLevelService,
    private readonly levelRewardService: LevelRewardService,
  ) {}

  async awardForQuest(input: AwardQuestXpInput, tx: Prisma.TransactionClient) {
    const transaction = await this.xpTransactionService.awardForQuest(
      input,
      tx,
    );
    await this.grantLevelRewards(input.userId, tx);

    return transaction;
  }

  async awardForSession(
    input: AwardSessionXpInput,
    tx: Prisma.TransactionClient,
  ) {
    const transaction = await this.xpTransactionService.awardForSession(
      input,
      tx,
    );
    await this.grantLevelRewards(input.userId, tx);

    return transaction;
  }

  async getProgress(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<XpProgress> {
    const currentXp = await this.xpTransactionService.getTotalXp(userId, tx);
    const levelProgress = await this.xpLevelService.computeProgress(
      currentXp,
      tx,
    );

    return {
      currentXp,
      ...levelProgress,
    };
  }

  async getLevel(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    const { level } = await this.getProgress(userId, tx);

    return level;
  }

  private async grantLevelRewards(
    userId: string,
    tx: Prisma.TransactionClient,
  ) {
    const level = await this.getLevel(userId, tx);

    await this.levelRewardService.grantForLevel(userId, level, tx);
  }
}
