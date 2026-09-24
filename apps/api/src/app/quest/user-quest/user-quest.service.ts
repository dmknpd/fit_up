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

export type UserQuestWithQuest = Prisma.UserQuestGetPayload<{
  select: typeof userQuestSelect;
}>;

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

  async findActiveWithProgress(userId: string) {
    const quests = await this.findActive(userId);
    const progressByUserQuestId = await this.countGoalProgressBatch(
      userId,
      quests,
    );

    return quests.map((userQuest) => ({
      ...userQuest,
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
    const progressByUserQuestId = await this.countGoalProgressBatch(
      userId,
      pending,
    );

    for (const userQuest of pending) {
      const progress = progressByUserQuestId.get(userQuest.id) ?? 0;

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
  /** Progress of every quest, keyed by user quest id. */
  private async countGoalProgressBatch(
    userId: string,
    userQuests: readonly UserQuestWithQuest[],
  ): Promise<Map<string, number>> {
    const byGoal = this.groupBy(
      userQuests,
      (userQuest) => userQuest.quest.goal,
    );

    const progressByGoal = await Promise.all(
      [...byGoal].map(([goal, quests]) => {
        switch (goal) {
          case QuestGoal.workout_count:
            return this.countWorkoutCountProgress(userId, quests);
          default: {
            const exhaustive: never = goal;

            throw new Error(`Unhandled quest goal: ${exhaustive}`);
          }
        }
      }),
    );

    return new Map(progressByGoal.flat());
  }

  private async countWorkoutCountProgress(
    userId: string,
    quests: readonly UserQuestWithQuest[],
  ): Promise<[string, number][]> {
    const since = quests.reduce(
      (min, quest) => (quest.assignedAt < min ? quest.assignedAt : min),
      quests[0].assignedAt,
    );

    const sessions = await this.prisma.workoutSession.findMany({
      where: {
        userId,
        status: WorkoutSessionStatus.completed,
        endedAt: { gte: since },
      },
      select: { endedAt: true },
    });

    return quests.map((quest): [string, number] => [
      quest.id,
      sessions.filter(
        (session) =>
          session.endedAt !== null && session.endedAt >= quest.assignedAt,
      ).length,
    ]);
  }

  private getExpirationDate(type: QuestType): Date {
    const now = new Date();

    if (type === QuestType.daily) {
      return endOfDay(now);
    }

    return endOfWeek(now, { weekStartsOn: 1 });
  }

  private buildQuestPool(quests: Quest[]): Map<QuestType, Quest[]> {
    return this.groupBy(this.shuffle(quests), (quest) => quest.type);
  }

  private groupBy<T, K>(items: readonly T[], key: (item: T) => K): Map<K, T[]> {
    const groups = new Map<K, T[]>();

    for (const item of items) {
      const groupKey = key(item);
      const list = groups.get(groupKey);

      if (list) {
        list.push(item);
      } else {
        groups.set(groupKey, [item]);
      }
    }

    return groups;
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
