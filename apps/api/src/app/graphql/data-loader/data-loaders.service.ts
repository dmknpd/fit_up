import DataLoader from 'dataloader';
import { Injectable } from '@nestjs/common';
import { UserAccessoryOwnedLoader } from '../../character/accessory/user-accessory.loader';
import { UserCatOwnedLoader } from '../../character/cat/user-cat.loader';
import { WorkoutPlan } from '../../workout/workout-plan/workout-plan.model';
import { WorkoutPlanLoader } from '../../workout/workout-plan/workout-plan.loader';
import { WorkoutSessionLog } from '../../workout/workout-session/workout-session-log/workout-session-log.model';
import { WorkoutSessionLogsLoader } from '../../workout/workout-session/workout-session-log/workout-session-log.loader';

export interface DataLoaders {
  workoutPlanLoader: DataLoader<string, WorkoutPlan | null>;
  logsLoader: DataLoader<string, WorkoutSessionLog[]>;
  userCatOwnedLoader: DataLoader<string, boolean>;
  userAccessoryOwnedLoader: DataLoader<string, boolean>;
}

@Injectable()
export class DataLoadersService {
  constructor(
    private readonly workoutPlanLoader: WorkoutPlanLoader,
    private readonly workoutSessionLogsLoader: WorkoutSessionLogsLoader,
    private readonly userCatOwnedLoader: UserCatOwnedLoader,
    private readonly userAccessoryOwnedLoader: UserAccessoryOwnedLoader,
  ) {}

  createLoaders(): DataLoaders {
    return {
      workoutPlanLoader: this.workoutPlanLoader.create(),
      logsLoader: this.workoutSessionLogsLoader.create(),
      userCatOwnedLoader: this.userCatOwnedLoader.create(),
      userAccessoryOwnedLoader: this.userAccessoryOwnedLoader.create(),
    };
  }
}
