import { Module } from '@nestjs/common';
import { CharacterModule } from '../../character/character.module';
import { UserAccessoryOwnedLoader } from '../../character/accessory/user-accessory.loader';
import { UserCatOwnedLoader } from '../../character/cat/user-cat.loader';
import { WorkoutModule } from '../../workout/workout.module';
import { WorkoutPlanLoader } from '../../workout/workout-plan/workout-plan.loader';
import { WorkoutSessionLogsLoader } from '../../workout/workout-session/workout-session-log/workout-session-log.loader';
import { DataLoadersService } from './data-loaders.service';

@Module({
  imports: [WorkoutModule, CharacterModule],
  providers: [
    DataLoadersService,
    WorkoutPlanLoader,
    WorkoutSessionLogsLoader,
    UserCatOwnedLoader,
    UserAccessoryOwnedLoader,
  ],
  exports: [DataLoadersService],
})
export class DataLoaderModule {}
