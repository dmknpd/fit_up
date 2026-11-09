import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { isRecordNotFound } from '../../../common/utils/prisma-error';
import { CoinTransactionService } from '../../coin/coin-transaction/coin-transaction.service';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationQueueService } from '../../queue/notification/notification-queue.service';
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
    private readonly notificationQueue: NotificationQueueService,
  ) {}

  async estimate(userId: string, locationId: string) {
    const [location, playerLevel] = await Promise.all([
      this.locationService.findByIdOrThrow(locationId),
      this.xpService.getLevel(userId),
    ]);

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

    const { duration, reward, playerLevel, requiredLevel } =
      await this.estimate(userId, locationId);

    this.assertLevelUnlocked(playerLevel, requiredLevel);

    const startedAt = new Date();
    const readyAt = new Date(startedAt.getTime() + duration * SECONDS_TO_MS);

    return this.prisma.expedition.create({
      data: { userId, locationId, reward, startedAt, readyAt },
    });
  }

  async findActive(userId: string) {
    return this.prisma.expedition.findFirst({
      where: { userId, claimedAt: null, cancelledAt: null },
      include: { location: true },
    });
  }

  async claim(userId: string, id: string) {
    const now = new Date();

    const claimed = await this.prisma.$transaction(async (tx) => {
      const active = await tx.expedition.findFirst({
        where: {
          id,
          userId,
          claimedAt: null,
          cancelledAt: null,
          readyAt: { lte: now },
        },
        include: { location: { select: { name: true } } },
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

    if (!claimed) return this.explainClaimFailure(userId, id);

    const { location, ...expedition } = claimed;

    await this.notificationQueue.coinReward({
      userId,
      name: `Expedition: ${location.name}`,
      amount: expedition.reward,
    });

    return expedition;
  }

  async cancel(userId: string, id: string) {
    const now = new Date();

    try {
      return await this.prisma.expedition.update({
        where: {
          id,
          userId,
          claimedAt: null,
          cancelledAt: null,
          readyAt: { gt: now },
        },
        data: { cancelledAt: now },
      });
    } catch (error) {
      if (!isRecordNotFound(error)) throw error;

      return this.explainCancelFailure(userId, id);
    }
  }

  private async findByIdOrThrow(userId: string, id: string) {
    const expedition = await this.prisma.expedition.findFirst({
      where: { id, userId },
    });

    if (!expedition) {
      throw new NotFoundException(`Expedition with id "${id}" not found`);
    }

    return expedition;
  }

  private async explainCancelFailure(userId: string, id: string) {
    const expedition = await this.findByIdOrThrow(userId, id);

    if (expedition.cancelledAt) return expedition;

    if (expedition.claimedAt) {
      throw new BadRequestException('Expedition was already claimed');
    }

    throw new BadRequestException(
      'Expedition is ready and can no longer be cancelled',
    );
  }

  private async explainClaimFailure(userId: string, id: string) {
    const expedition = await this.findByIdOrThrow(userId, id);

    if (expedition.claimedAt) return expedition;

    if (expedition.cancelledAt) {
      throw new BadRequestException('Expedition was cancelled');
    }

    throw new BadRequestException(`Expedition is not ready yet`);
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
      bonusPercent,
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
