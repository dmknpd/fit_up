import { Module } from '@nestjs/common';
import { UserQuestResolver } from './user-quest.resolver';
import { UserQuestService } from './user-quest.service';

@Module({
  providers: [UserQuestResolver, UserQuestService],
  exports: [UserQuestService],
})
export class UserQuestModule {}
