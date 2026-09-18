import { Module } from '@nestjs/common';
import { UserQuestModule } from './user-quest/user-quest.module';
import { QuestResolver } from './quest.resolver';
import { QuestService } from './quest.service';

@Module({
  imports: [UserQuestModule],
  providers: [QuestResolver, QuestService],
  exports: [QuestService],
})
export class QuestModule {}
