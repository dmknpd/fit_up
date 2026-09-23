import { Injectable } from '@nestjs/common';
import { endOfDay, endOfWeek, startOfDay } from 'date-fns';
import { isUniqueConstraintViolation } from '../../../common/utils/prisma-error';
import { Prisma, type Quest } from '../../prisma/generated/client';
import {
  QuestGoal,
  QuestType,
  WorkoutSessionStatus,
} from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { QuestSlotService } from '../quest-slot/quest-slot.service';

export const userQuestSelect = {
  id: true,
  userId: true,
  assignedAt: true,
  expiresAt: true,
  completedAt: true,
  xpAwarded: true,
  slotId: true,
  quest: true,
} satisfies Prisma.UserQuestSelect;

@Injectable()
export class UserQuestService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly questSlotService: QuestSlotService,
  ) {}

  async findActive(userId: string) {
    return this.prisma.userQuest.findMany({
      where: {
        userId,
        expiresAt: { gte: startOfDay(new Date()) },
      },
      orderBy: { slot: { createdAt: 'asc' } },
      select: userQuestSelect,
    });
  }

  /** Active quests with the progress they have made since being assigned. */
  async findActiveWithProgress(userId: string) {
    const quests = await this.findActive(userId);

    return Promise.all(
      quests.map(async (userQuest) => ({
        ...userQuest,
        progress: await this.countGoalProgress(
          userId,
          userQuest.quest.goal,
          userQuest.assignedAt,
        ),
      })),
    );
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

    const quests = await this.prisma.quest.findMany({
      where: {
        deletedAt: null,
        type: { in: freeSlotTypes },
        ...(usedQuestIds.size > 0 && { id: { notIn: [...usedQuestIds] } }),
      },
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

    for (const userQuest of pending) {
      const progress = await this.countGoalProgress(
        userId,
        userQuest.quest.goal,
        userQuest.assignedAt,
      );

      if (progress < userQuest.quest.targetValue) continue;

      await this.prisma.userQuest.updateMany({
        where: { id: userQuest.id, completedAt: null },
        data: {
          completedAt: new Date(),
          xpAwarded: userQuest.quest.xpReward,
        },
      });
    }
  }

  private async deleteExpired(userId: string) {
    await this.prisma.userQuest.deleteMany({
      where: {
        userId,
        completedAt: null,
        expiresAt: { lt: startOfDay(new Date()) },
      },
    });
  }

  // Helpers
  private countGoalProgress(
    userId: string,
    goal: QuestGoal,
    since: Date,
  ): Promise<number> {
    switch (goal) {
      case QuestGoal.workout_count:
        return this.prisma.workoutSession.count({
          where: {
            userId,
            endedAt: { gte: since },
            status: WorkoutSessionStatus.completed,
          },
        });
    }
  }

  private getExpirationDate(type: QuestType): Date {
    const now = new Date();

    if (type === QuestType.daily) {
      return endOfDay(now);
    }

    return endOfWeek(now, { weekStartsOn: 1 });
  }

  private buildQuestPool(quests: Quest[]): Map<QuestType, Quest[]> {
    const shuffled = this.shuffle(quests);

    return this.groupByType(shuffled);
  }

  private groupByType(quests: Quest[]): Map<QuestType, Quest[]> {
    const byType = new Map<QuestType, Quest[]>();

    for (const quest of quests) {
      const list = byType.get(quest.type);

      if (list) {
        list.push(quest);
      } else {
        byType.set(quest.type, [quest]);
      }
    }

    return byType;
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
