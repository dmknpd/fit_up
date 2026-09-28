import { Injectable } from '@nestjs/common';
import { groupBy } from '../../../common/utils';
import type { Quest } from '../../prisma/generated/client';
import { QuestGoal } from '../../prisma/generated/enums';
import { WorkoutSessionService } from '../../workout/workout-session/workout-session.service';

export type QuestProgressTarget = {
  id: string;
  assignedAt: Date;
  quest: Quest;
};

export type QuestProgressSession = {
  endedAt: Date | null;
  workoutPlanId: string;
  logs: { exerciseId: string; durationSeconds: number | null }[];
};

@Injectable()
export class QuestProgressService {
  constructor(private readonly workoutSessionService: WorkoutSessionService) {}

  async computeBatch(
    userId: string,
    quests: readonly QuestProgressTarget[],
  ): Promise<Map<string, number>> {
    if (quests.length === 0) {
      return new Map();
    }

    const sessions = await this.workoutSessionService.findCompletedSince(
      userId,
      this.earliestAssignment(quests),
    );

    const byGoal = groupBy(quests, (quest) => quest.quest.goal);

    const progressByGoal = [...byGoal].map(([goal, grouped]) => {
      switch (goal) {
        case QuestGoal.workout_count:
          return this.countWorkoutProgress(grouped, sessions);
        case QuestGoal.workout_plan_count:
          return this.countWorkoutPlanProgress(grouped, sessions);
        case QuestGoal.exercise_count:
          return this.countExerciseProgress(grouped, sessions);
        case QuestGoal.exercise_sets_count:
          return this.countExerciseSetProgress(grouped, sessions);
        case QuestGoal.exercise_duration_count:
          return this.countExerciseDurationProgress(grouped, sessions);
        default: {
          const exhaustive: never = goal;

          throw new Error(`Unhandled quest goal: ${exhaustive}`);
        }
      }
    });

    return new Map(progressByGoal.flat());
  }

  private countWorkoutProgress(
    quests: readonly QuestProgressTarget[],
    sessions: readonly QuestProgressSession[],
  ): [string, number][] {
    return quests.map((quest): [string, number] => [
      quest.id,
      sessions.filter(
        (session) =>
          session.endedAt !== null && session.endedAt >= quest.assignedAt,
      ).length,
    ]);
  }

  private countWorkoutPlanProgress(
    quests: readonly QuestProgressTarget[],
    sessions: readonly QuestProgressSession[],
  ): [string, number][] {
    return quests.map((userQuest): [string, number] => {
      const planId = this.requireQuestField(userQuest.quest, 'workoutPlanId');

      return [
        userQuest.id,
        sessions.filter(
          (session) =>
            session.workoutPlanId === planId &&
            session.endedAt !== null &&
            session.endedAt >= userQuest.assignedAt,
        ).length,
      ];
    });
  }

  private countExerciseProgress(
    quests: readonly QuestProgressTarget[],
    sessions: readonly QuestProgressSession[],
  ): [string, number][] {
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

  private countExerciseSetProgress(
    quests: readonly QuestProgressTarget[],
    sessions: readonly QuestProgressSession[],
  ): [string, number][] {
    return this.aggregateExerciseLogProgress(quests, sessions, () => 1);
  }

  private countExerciseDurationProgress(
    quests: readonly QuestProgressTarget[],
    sessions: readonly QuestProgressSession[],
  ): [string, number][] {
    return this.aggregateExerciseLogProgress(
      quests,
      sessions,
      (log) => log.durationSeconds ?? 0,
    );
  }

  private aggregateExerciseLogProgress(
    quests: readonly QuestProgressTarget[],
    sessions: readonly QuestProgressSession[],
    measure: (log: { durationSeconds: number | null }) => number,
  ): [string, number][] {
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

  // Helpers
  private earliestAssignment(quests: readonly QuestProgressTarget[]): Date {
    return quests.reduce(
      (min, quest) => (quest.assignedAt < min ? quest.assignedAt : min),
      quests[0].assignedAt,
    );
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
}
