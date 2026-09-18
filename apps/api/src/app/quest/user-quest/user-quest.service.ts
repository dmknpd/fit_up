import { Injectable } from '@nestjs/common';
import { endOfDay, endOfWeek, startOfDay } from 'date-fns';
import { Prisma, type Quest } from '../../prisma/generated/client';
import { QuestType } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { QuestSlotService } from '../quest-slot/quest-slot.service';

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
        completedAt: null,
        expiresAt: { gte: startOfDay(new Date()) },
      },
      orderBy: { expiresAt: 'asc' },
    });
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
    await this.deleteExpired(userId);

    const [slots, active, quests] = await Promise.all([
      this.questSlotService.findMany(),
      this.findActive(userId),
      this.prisma.quest.findMany({ where: { deletedAt: null } }),
    ]);

    const occupiedSlotIds = new Set(active.map((a) => a.slotId));
    const activeQuestIds = new Set(active.map((a) => a.questId));

    const availableByType = this.groupAvailableByType(quests, activeQuestIds);

    for (const slot of slots) {
      if (occupiedSlotIds.has(slot.id)) continue;

      const pool = availableByType.get(slot.type);
      const quest = pool?.pop();

      if (!quest) continue;

      try {
        await this.assign(userId, quest, slot.id);
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2002'
        ) {
          // If slot is occupied by a concurrent call - returning the quest to the pool
          pool!.push(quest);
          continue;
        }
        throw error;
      }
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
  private getExpirationDate(type: QuestType): Date {
    const now = new Date();

    if (type === QuestType.daily) {
      return endOfDay(now);
    }

    return endOfWeek(now, { weekStartsOn: 1 });
  }

  private groupAvailableByType(
    quests: Quest[],
    excludedQuestIds: Set<string>,
  ): Map<QuestType, Quest[]> {
    const byType = new Map<QuestType, Quest[]>();

    for (const quest of quests) {
      if (excludedQuestIds.has(quest.id)) continue;

      const list = byType.get(quest.type);

      if (list) {
        list.push(quest);
      } else {
        byType.set(quest.type, [quest]);
      }
    }

    for (const [type, list] of byType) {
      byType.set(type, this.shuffled(list));
    }

    return byType;
  }

  private shuffled<T>(items: T[]): T[] {
    const result = [...items];

    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
  }
}
