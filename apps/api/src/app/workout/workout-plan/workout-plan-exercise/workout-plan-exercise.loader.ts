import DataLoader from 'dataloader';
import { Injectable } from '@nestjs/common';
import { WorkoutSessionLogService } from '../../workout-session/workout-session-log/workout-session-log.service';

export interface LastWeightKey {
  userId: string;
  exerciseId: string;
}

const cacheKeyFn = (key: LastWeightKey) => `${key.userId}:${key.exerciseId}`;

@Injectable()
export class WorkoutPlanExerciseLastWeightLoader {
  constructor(private readonly service: WorkoutSessionLogService) {}

  create(): DataLoader<LastWeightKey, number | null, string> {
    return new DataLoader(
      async (keys: readonly LastWeightKey[]) => {
        const userId = keys[0].userId;
        const exerciseIds = keys.map((key) => key.exerciseId);

        const byExercise = await this.service.findLastWeightsByExercise(
          userId,
          exerciseIds,
        );

        return keys.map((key) => byExercise.get(key.exerciseId) ?? null);
      },
      { cacheKeyFn },
    );
  }
}
