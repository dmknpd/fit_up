import DataLoader from 'dataloader';
import { Injectable } from '@nestjs/common';
import { WorkoutPlan } from '../../workout/workout-plan/workout-plan.model';
import { WorkoutPlanLoader } from '../../workout/workout-plan/workout-plan.loader';
import { WorkoutPlanExerciseLastWeightLoader } from '../../workout/workout-plan/workout-plan-exercise/workout-plan-exercise.loader';
import type { LastWeightKey } from '../../workout/workout-plan/workout-plan-exercise/workout-plan-exercise.loader';
import { WorkoutSessionLog } from '../../workout/workout-session/workout-session-log/workout-session-log.model';
import { WorkoutSessionLogsLoader } from '../../workout/workout-session/workout-session-log/workout-session-log.loader';

export interface DataLoaders {
  workoutPlanLoader: DataLoader<string, WorkoutPlan | null>;
  logsLoader: DataLoader<string, WorkoutSessionLog[]>;
  exerciseLastWeightLoader: DataLoader<LastWeightKey, number | null>;
}

@Injectable()
export class DataLoadersService {
  constructor(
    private readonly workoutPlanLoader: WorkoutPlanLoader,
    private readonly workoutSessionLogsLoader: WorkoutSessionLogsLoader,
    private readonly exerciseLastWeightLoader: WorkoutPlanExerciseLastWeightLoader,
  ) {}

  createLoaders(): DataLoaders {
    return {
      workoutPlanLoader: this.workoutPlanLoader.create(),
      logsLoader: this.workoutSessionLogsLoader.create(),
      exerciseLastWeightLoader: this.exerciseLastWeightLoader.create(),
    };
  }
}
