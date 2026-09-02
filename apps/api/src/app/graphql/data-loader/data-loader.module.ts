import { Module } from '@nestjs/common';
import { WorkoutModule } from '../../workout/workout.module';
import { WorkoutPlanLoader } from '../../workout/workout-plan/workout-plan.loader';
import { WorkoutSessionLogsLoader } from '../../workout/workout-session/workout-session-log/workout-session-log.loader';
import { DataLoadersService } from './data-loaders.service';

@Module({
  imports: [WorkoutModule],
  providers: [DataLoadersService, WorkoutPlanLoader, WorkoutSessionLogsLoader],
  exports: [DataLoadersService],
})
export class DataLoaderModule {}
