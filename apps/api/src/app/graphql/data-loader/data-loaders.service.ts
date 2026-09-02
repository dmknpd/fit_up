import DataLoader from 'dataloader';
import { Injectable } from '@nestjs/common';
import { WorkoutPlan } from '../../workout/workout-plan/workout-plan.model';
import { WorkoutPlanLoader } from '../../workout/workout-plan/workout-plan.loader';
import { WorkoutSessionLog } from '../../workout/workout-session/workout-session-log/workout-session-log.model';
import { WorkoutSessionLogsLoader } from '../../workout/workout-session/workout-session-log/workout-session-log.loader';

export interface DataLoaders {
  workoutPlanLoader: DataLoader<string, WorkoutPlan | null>;
  logsLoader: DataLoader<string, WorkoutSessionLog[]>;
}

@Injectable()
export class DataLoadersService {
  constructor(
    private readonly workoutPlanLoader: WorkoutPlanLoader,
    private readonly workoutSessionLogsLoader: WorkoutSessionLogsLoader,
  ) {}

  createLoaders(): DataLoaders {
    return {
      workoutPlanLoader: this.workoutPlanLoader.create(),
      logsLoader: this.workoutSessionLogsLoader.create(),
    };
  }
}
