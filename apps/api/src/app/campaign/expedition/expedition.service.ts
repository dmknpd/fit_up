import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CoinTransactionService } from '../../coin/coin-transaction/coin-transaction.service';
import { PrismaService } from '../../prisma/prisma.service';
import { XpService } from '../../xp/xp.service';
import { LocationService } from '../location/location.service';
import {
  LEVEL_BONUS_PERCENT,
  MAX_LEVEL_BONUS_PERCENT,
  SECONDS_TO_MS,
} from './expedition.constants';
import type {
  CalculateExpeditionStatsParams,
  ExpeditionStats,
} from './expedition.types';

@Injectable()
export class ExpeditionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly locationService: LocationService,
    private readonly xpService: XpService,
    private readonly coinTransactionService: CoinTransactionService,
  ) {}

  async estimate(userId: string, locationId: string) {
    const [location, playerLevel] = await Promise.all([
      this.locationService.findByIdOrThrow(locationId),
      this.xpService.getLevel(userId),
    ]);

    this.assertLevelUnlocked(playerLevel, location.requiredLevel);

    return {
      ...this.calculateStats({
        baseDuration: location.baseDuration,
        baseReward: location.baseReward,
        requiredLevel: location.requiredLevel,
        playerLevel,
      }),
      playerLevel,
      requiredLevel: location.requiredLevel,
    };
  }

  async start(userId: string, locationId: string) {
    const active = await this.findActive(userId);

    if (active) return active;

    const { duration, reward } = await this.estimate(userId, locationId);

    const startedAt = new Date();
    const readyAt = new Date(startedAt.getTime() + duration * SECONDS_TO_MS);

    return this.prisma.expedition.create({
      data: { userId, locationId, reward, startedAt, readyAt },
    });
  }

  async findActive(userId: string) {
    return this.prisma.expedition.findFirst({
      where: { userId, claimedAt: null, cancelledAt: null },
    });
  }

  async claim(userId: string, id: string) {
    const now = new Date();

    const expedition = await this.prisma.$transaction(async (tx) => {
      const active = await tx.expedition.findFirst({
        where: {
          id,
          userId,
          claimedAt: null,
          cancelledAt: null,
          readyAt: { lte: now },
        },
      });

      if (!active) return null;

      // Only the request that flips claimed_at may credit the coins
      const { count } = await tx.expedition.updateMany({
        where: {
          id,
          userId,
          claimedAt: null,
          cancelledAt: null,
          readyAt: { lte: now },
        },
        data: { claimedAt: now },
      });

      if (count === 0) return null;

      await this.coinTransactionService.createReward(
        { userId, amount: active.reward, expeditionId: id },
        tx,
      );

      return { ...active, claimedAt: now };
    });

    return expedition ?? this.explainClaimFailure(userId, id);
  }

  private async explainClaimFailure(userId: string, id: string) {
    const expedition = await this.prisma.expedition.findFirst({
      where: { id, userId },
    });

    if (!expedition) {
      throw new NotFoundException(`Expedition with id "${id}" not found`);
    }

    // Already claimed - the retry gets the same result instead of an error
    if (expedition.claimedAt) return expedition;

    if (expedition.cancelledAt) {
      throw new BadRequestException('Expedition was cancelled');
    }

    throw new BadRequestException(
      `Expedition is not ready yet, ready at ${expedition.readyAt.toISOString()}`,
    );
  }

  private calculateStats(
    params: CalculateExpeditionStatsParams,
  ): ExpeditionStats {
    const { baseDuration, baseReward, requiredLevel, playerLevel } = params;

    const levelsAbove = Math.max(0, playerLevel - requiredLevel);
    const bonusPercent = Math.min(
      MAX_LEVEL_BONUS_PERCENT,
      levelsAbove * LEVEL_BONUS_PERCENT,
    );

    const durationMultiplier = (100 - bonusPercent) / 100;
    const rewardMultiplier = (100 + bonusPercent) / 100;

    return {
      duration: Math.max(1, Math.round(baseDuration * durationMultiplier)),
      reward: Math.round(baseReward * rewardMultiplier),
      durationMultiplier,
      rewardMultiplier,
    };
  }

  private assertLevelUnlocked(playerLevel: number, requiredLevel: number) {
    if (playerLevel < requiredLevel) {
      throw new BadRequestException(
        `Level ${requiredLevel} required to start this expedition (your level: ${playerLevel})`,
      );
    }
  }
}
