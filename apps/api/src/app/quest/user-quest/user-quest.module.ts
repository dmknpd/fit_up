import { Module } from '@nestjs/common';
import { WorkoutSessionModule } from '../../workout/workout-session/workout-session.module';
import { QuestModule } from '../quest.module';
import { QuestSlotModule } from '../quest-slot/quest-slot.module';
import { QuestProgressService } from './quest-progress.service';
import { UserQuestResolver } from './user-quest.resolver';
import { UserQuestService } from './user-quest.service';

@Module({
  imports: [QuestModule, QuestSlotModule, WorkoutSessionModule],
  providers: [UserQuestResolver, UserQuestService, QuestProgressService],
  exports: [UserQuestService],
})
export class UserQuestModule {}
