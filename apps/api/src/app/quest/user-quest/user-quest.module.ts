import { Module } from '@nestjs/common';
import { QuestSlotModule } from '../quest-slot/quest-slot.module';
import { UserQuestResolver } from './user-quest.resolver';
import { UserQuestService } from './user-quest.service';

@Module({
  imports: [QuestSlotModule],
  providers: [UserQuestResolver, UserQuestService],
  exports: [UserQuestService],
})
export class UserQuestModule {}
