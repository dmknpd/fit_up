import { Module } from '@nestjs/common';
import { QuestSlotModule } from './quest-slot/quest-slot.module';
import { UserQuestModule } from './user-quest/user-quest.module';
import { QuestResolver } from './quest.resolver';
import { QuestService } from './quest.service';

@Module({
  imports: [UserQuestModule, QuestSlotModule],
  providers: [QuestResolver, QuestService],
  exports: [QuestService],
})
export class QuestModule {}
