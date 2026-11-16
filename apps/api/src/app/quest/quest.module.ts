import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { WorkoutModule } from '../workout/workout.module';
import { XpModule } from '../xp/xp.module';
import { QuestSlotResolver } from './quest-slot/quest-slot.resolver';
import { QuestSlotService } from './quest-slot/quest-slot.service';
import { QuestQueueProcessor } from './queue/quest-queue.processor';
import { QuestResolver } from './quest.resolver';
import { QuestService } from './quest.service';
import { QuestProgressService } from './user-quest/quest-progress.service';
import { UserQuestResolver } from './user-quest/user-quest.resolver';
import { UserQuestService } from './user-quest/user-quest.service';

@Module({
  imports: [AuditModule, WorkoutModule, XpModule],
  providers: [
    QuestResolver,
    QuestService,
    QuestSlotResolver,
    QuestSlotService,
    UserQuestResolver,
    UserQuestService,
    QuestProgressService,
    QuestQueueProcessor,
  ],
  exports: [UserQuestService],
})
export class QuestModule {}
