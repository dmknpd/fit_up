import { Module } from '@nestjs/common';
import { QuestModule } from '../quest/quest.module';
import { WorkoutModule } from '../workout/workout.module';
import { XpLevelResolver } from './xp-level/xp-level.resolver';
import { XpLevelService } from './xp-level/xp-level.service';
import { XpService } from './xp.service';

@Module({
  imports: [WorkoutModule, QuestModule],
  providers: [XpService, XpLevelService, XpLevelResolver],
  exports: [XpService],
})
export class XpModule {}
