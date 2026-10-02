import { Module } from '@nestjs/common';
import { NotificationModule } from '../notification/notification.module';
import { WorkoutModule } from '../workout/workout.module';
import { QuestSlotResolver } from './quest-slot/quest-slot.resolver';
import { QuestSlotService } from './quest-slot/quest-slot.service';
import { QuestResolver } from './quest.resolver';
import { QuestService } from './quest.service';
import { QuestProgressService } from './user-quest/quest-progress.service';
import { UserQuestResolver } from './user-quest/user-quest.resolver';
import { UserQuestService } from './user-quest/user-quest.service';

@Module({
  imports: [WorkoutModule, NotificationModule],
  providers: [
    QuestResolver,
    QuestService,
    QuestSlotResolver,
    QuestSlotService,
    UserQuestResolver,
    UserQuestService,
    QuestProgressService,
  ],
  exports: [UserQuestService],
})
export class QuestModule {}
