import DataLoader from 'dataloader';
import { Injectable } from '@nestjs/common';
import { Quest } from '../../quest/quest.model';
import { QuestLoader } from '../../quest/quest.loader';
import { WorkoutPlan } from '../../workout/workout-plan/workout-plan.model';
import { WorkoutPlanLoader } from '../../workout/workout-plan/workout-plan.loader';
import { WorkoutSessionLog } from '../../workout/workout-session/workout-session-log/workout-session-log.model';
import { WorkoutSessionLogsLoader } from '../../workout/workout-session/workout-session-log/workout-session-log.loader';

export interface DataLoaders {
  workoutPlanLoader: DataLoader<string, WorkoutPlan | null>;
  logsLoader: DataLoader<string, WorkoutSessionLog[]>;
  questLoader: DataLoader<string, Quest | null>;
}

@Injectable()
export class DataLoadersService {
  constructor(
    private readonly workoutPlanLoader: WorkoutPlanLoader,
    private readonly workoutSessionLogsLoader: WorkoutSessionLogsLoader,
    private readonly questLoader: QuestLoader,
  ) {}

  createLoaders(): DataLoaders {
    return {
      workoutPlanLoader: this.workoutPlanLoader.create(),
      logsLoader: this.workoutSessionLogsLoader.create(),
      questLoader: this.questLoader.create(),
    };
  }
}
