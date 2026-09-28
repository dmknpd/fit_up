import { Module } from '@nestjs/common';
import { UserQuestModule } from '../quest/user-quest/user-quest.module';
import { WorkoutSessionModule } from '../workout/workout-session/workout-session.module';
import { XpLevelResolver } from './xp-level/xp-level.resolver';
import { XpLevelService } from './xp-level/xp-level.service';
import { XpService } from './xp.service';

@Module({
  imports: [WorkoutSessionModule, UserQuestModule],
  providers: [XpService, XpLevelService, XpLevelResolver],
  exports: [XpService],
})
export class XpModule {}
