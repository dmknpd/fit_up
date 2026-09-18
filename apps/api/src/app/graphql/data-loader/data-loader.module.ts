import { Module } from '@nestjs/common';
import { QuestLoader } from '../../quest/quest.loader';
import { QuestModule } from '../../quest/quest.module';
import { WorkoutModule } from '../../workout/workout.module';
import { WorkoutPlanLoader } from '../../workout/workout-plan/workout-plan.loader';
import { WorkoutSessionLogsLoader } from '../../workout/workout-session/workout-session-log/workout-session-log.loader';
import { DataLoadersService } from './data-loaders.service';

@Module({
  imports: [WorkoutModule, QuestModule],
  providers: [
    DataLoadersService,
    WorkoutPlanLoader,
    WorkoutSessionLogsLoader,
    QuestLoader,
  ],
  exports: [DataLoadersService],
})
export class DataLoaderModule {}
