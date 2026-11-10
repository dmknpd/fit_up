import { Injectable } from '@nestjs/common';
import { groupBy } from '../../../common/utils';
import {
  endOfUtcDay,
  endOfUtcWeek,
  startOfUtcDay,
} from '../../../common/utils/date';
import { isUniqueConstraintViolation } from '../../../common/utils/prisma-error';
import { NotificationQueueService } from '../../queue/notification/notification-queue.service';
import { Prisma, type Quest } from '../../prisma/generated/client';
import { QuestType } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { XpTransactionService } from '../../xp/xp-transaction/xp-transaction.service';
import { QuestSlotService } from '../quest-slot/quest-slot.service';
import { QuestService } from '../quest.service';
import { QuestProgressService } from './quest-progress.service';

export const userQuestSelect = {
  id: true,
  userId: true,
  assignedAt: true,
  expiresAt: true,
  completedAt: true,
  slotId: true,
  quest: true,
  xpTransaction: { select: { amount: true } },
} satisfies Prisma.UserQuestSelect;

export type UserQuestWithQuest = Prisma.UserQuestGetPayload<{
  select: typeof userQuestSelect;
}>;

@Injectable()
export class UserQuestService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly questService: QuestService,
    private readonly questSlotService: QuestSlotService,
    private readonly questProgressService: QuestProgressService,
    private readonly notificationQueueService: NotificationQueueService,
    private readonly xpTransactionService: XpTransactionService,
  ) {}

  async findActive(userId: string) {
    return this.prisma.userQuest.findMany({
      where: {
        userId,
        expiresAt: { gte: startOfUtcDay(new Date()) },
      },
      orderBy: { slot: { createdAt: 'asc' } },
      select: userQuestSelect,
    });
  }

  async findActiveWithProgress(userId: string) {
    const quests = await this.findActive(userId);
    const progressByUserQuestId = await this.questProgressService.computeBatch(
      userId,
      quests,
    );

    return quests.map(({ xpTransaction, ...userQuest }) => ({
      ...userQuest,
      xpAwarded: xpTransaction?.amount ?? 0,
      progress: progressByUserQuestId.get(userQuest.id) ?? 0,
    }));
  }

  private async assign(userId: string, quest: Quest, slotId: string) {
    await this.prisma.userQuest.create({
      data: {
        userId,
        questId: quest.id,
        slotId,
        expiresAt: this.getExpirationDate(quest.type),
      },
    });
  }

  async refillQuestSlots(userId: string) {
    const [slots, current] = await Promise.all([
      this.questSlotService.findMany(),
      this.findActive(userId),
    ]);

    const occupiedSlotIds = new Set(current.map((row) => row.slotId));
    const freeSlots = slots.filter((slot) => !occupiedSlotIds.has(slot.id));

    if (freeSlots.length === 0) return;

    const usedQuestIds = new Set(current.map((row) => row.quest.id));
    const freeSlotTypes = [...new Set(freeSlots.map((slot) => slot.type))];

    const quests = await this.questService.findPool({
      types: freeSlotTypes,
      excludeIds: [...usedQuestIds],
    });

    if (quests.length === 0) return;

    await this.deleteExpired(userId);

    const questPool = this.buildQuestPool(quests);

    for (const slot of freeSlots) {
      const candidates = questPool.get(slot.type);
      const quest = candidates?.pop();

      if (!quest) continue;

      try {
        await this.assign(userId, quest, slot.id);
      } catch (error) {
        if (isUniqueConstraintViolation(error)) {
          // If slot is occupied by a concurrent call - returning the quest to the pool
          candidates!.push(quest);
          continue;
        }
        throw error;
      }
    }
  }

  async completeQuests(userId: string) {
    const active = await this.findActive(userId);
    const pending = active.filter((userQuest) => !userQuest.completedAt);
    const progressByUserQuestId = await this.questProgressService.computeBatch(
      userId,
      pending,
    );

    for (const userQuest of pending) {
      const progress = progressByUserQuestId.get(userQuest.id) ?? 0;

      if (progress < userQuest.quest.targetValue) continue;

      const xpReward = userQuest.quest.xpReward;

      const completed = await this.prisma.$transaction(async (tx) => {
        const { count } = await tx.userQuest.updateMany({
          where: { id: userQuest.id, completedAt: null },
          data: { completedAt: new Date() },
        });

        // Skipped when a concurrent call already completed the quest
        if (count === 0) return false;

        if (xpReward > 0) {
          await this.xpTransactionService.awardForQuest(
            { userId, amount: xpReward, userQuestId: userQuest.id },
            tx,
          );
        }

        return true;
      });

      if (!completed) continue;

      await this.notificationQueueService.questCompleted({
        userId,
        name: userQuest.quest.title,
        xpReward,
      });
    }
  }

  private async deleteExpired(userId: string) {
    await this.prisma.userQuest.deleteMany({
      where: {
        userId,
        completedAt: null,
        expiresAt: { lt: startOfUtcDay(new Date()) },
      },
    });
  }

  // Helpers
  private getExpirationDate(type: QuestType): Date {
    const now = new Date();

    if (type === QuestType.daily) {
      return endOfUtcDay(now);
    }

    return endOfUtcWeek(now);
  }

  private buildQuestPool(quests: Quest[]): Map<QuestType, Quest[]> {
    return groupBy(this.shuffle(quests), (quest) => quest.type);
  }

  private shuffle<T>(items: readonly T[]): T[] {
    const result = [...items];

    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
  }
}
