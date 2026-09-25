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
            return this.countWorkoutProgress(userId, quests);
          case QuestGoal.workout_plan_count:
            return this.countWorkoutPlanProgress(userId, quests);
          case QuestGoal.exercise_count:
            return this.countExerciseProgress(userId, quests);
          case QuestGoal.exercise_sets_count:
            return this.countExerciseSetProgress(userId, quests);
          case QuestGoal.exercise_duration_count:
            return this.countExerciseDurationProgress(userId, quests);
          default: {
            const exhaustive: never = goal;

            throw new Error(`Unhandled quest goal: ${exhaustive}`);
          }
        }
      }),
    );

    return new Map(progressByGoal.flat());
  }

  private async countWorkoutProgress(
    userId: string,
    quests: readonly UserQuestWithQuest[],
  ): Promise<[string, number][]> {
    const sessions = await this.prisma.workoutSession.findMany({
      where: {
        userId,
        status: WorkoutSessionStatus.completed,
        endedAt: { gte: this.earliestAssignment(quests) },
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

  private async countWorkoutPlanProgress(
    userId: string,
    quests: readonly UserQuestWithQuest[],
  ): Promise<[string, number][]> {
    const planIds = [
      ...new Set(
        quests.map((userQuest) =>
          this.requireQuestField(userQuest.quest, 'workoutPlanId'),
        ),
      ),
    ];

    const sessions = await this.prisma.workoutSession.findMany({
      where: {
        userId,
        status: WorkoutSessionStatus.completed,
        workoutPlanId: { in: planIds },
        endedAt: { gte: this.earliestAssignment(quests) },
      },
      select: { endedAt: true, workoutPlanId: true },
    });

    return quests.map((userQuest): [string, number] => [
      userQuest.id,
      sessions.filter(
        (session) =>
          session.workoutPlanId === userQuest.quest.workoutPlanId &&
          session.endedAt !== null &&
          session.endedAt >= userQuest.assignedAt,
      ).length,
    ]);
  }

  private async countExerciseProgress(
    userId: string,
    quests: readonly UserQuestWithQuest[],
  ): Promise<[string, number][]> {
    const sessions = await this.prisma.workoutSession.findMany({
      where: {
        userId,
        status: WorkoutSessionStatus.completed,
        endedAt: { gte: this.earliestAssignment(quests) },
      },
      select: {
        endedAt: true,
        logs: { select: { exerciseId: true } },
      },
    });

    return quests.map((userQuest): [string, number] => {
      const exerciseIds = new Set(
        sessions
          .filter(
            (session) =>
              session.endedAt !== null &&
              session.endedAt >= userQuest.assignedAt,
          )
          .flatMap((session) => session.logs.map((log) => log.exerciseId)),
      );

      return [userQuest.id, exerciseIds.size];
    });
  }

  private async countExerciseSetProgress(
    userId: string,
    quests: readonly UserQuestWithQuest[],
  ): Promise<[string, number][]> {
    return this.aggregateExerciseLogProgress(userId, quests, () => 1);
  }

  private async countExerciseDurationProgress(
    userId: string,
    quests: readonly UserQuestWithQuest[],
  ): Promise<[string, number][]> {
    return this.aggregateExerciseLogProgress(
      userId,
      quests,
      (log) => log.durationSeconds ?? 0,
    );
  }

  private async aggregateExerciseLogProgress(
    userId: string,
    quests: readonly UserQuestWithQuest[],
    measure: (log: { durationSeconds: number | null }) => number,
  ): Promise<[string, number][]> {
    const exerciseIds = [
      ...new Set(
        quests.map((userQuest) =>
          this.requireQuestField(userQuest.quest, 'exerciseId'),
        ),
      ),
    ];

    const sessions = await this.prisma.workoutSession.findMany({
      where: {
        userId,
        status: WorkoutSessionStatus.completed,
        endedAt: { gte: this.earliestAssignment(quests) },
      },
      select: {
        endedAt: true,
        logs: {
          where: { exerciseId: { in: exerciseIds } },
          select: {
            exerciseId: true,
            durationSeconds: true,
          },
        },
      },
    });

    return quests.map((userQuest): [string, number] => {
      const exerciseId = this.requireQuestField(userQuest.quest, 'exerciseId');

      const total = sessions
        .filter(
          (session) =>
            session.endedAt !== null && session.endedAt >= userQuest.assignedAt,
        )
        .flatMap((session) => session.logs)
        .filter((log) => log.exerciseId === exerciseId)
        .reduce((sum, log) => sum + measure(log), 0);

      return [userQuest.id, total];
    });
  }

  private earliestAssignment(quests: readonly UserQuestWithQuest[]): Date {
    return quests.reduce(
      (min, quest) => (quest.assignedAt < min ? quest.assignedAt : min),
      quests[0].assignedAt,
    );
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

  private requireQuestField<K extends keyof Quest>(
    quest: Quest,
    field: K,
  ): NonNullable<Quest[K]> {
    const value = quest[field];

    if (value === null || value === undefined) {
      throw new Error(
        `Quest "${quest.id}" with goal "${quest.goal}" is missing required field "${String(field)}"`,
      );
    }

    return value;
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
