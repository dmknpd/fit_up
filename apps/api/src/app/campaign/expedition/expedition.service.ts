import { BadRequestException, Injectable } from '@nestjs/common';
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

  private async findActive(userId: string) {
    return this.prisma.expedition.findFirst({
      where: { userId, claimedAt: null, cancelledAt: null },
    });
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
