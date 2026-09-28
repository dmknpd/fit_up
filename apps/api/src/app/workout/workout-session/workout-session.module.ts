import { Module } from '@nestjs/common';
import { WorkoutPlanModule } from '../workout-plan/workout-plan.module';
import { UserQuestModule } from '../../quest/user-quest/user-quest.module';
import { XpModule } from '../../xp/xp.module';
import { WorkoutSessionResolver } from './workout-session.resolver';
import { WorkoutSessionService } from './workout-session.service';
import { WorkoutSessionLogResolver } from './workout-session-log/workout-session-log.resolver';
import { WorkoutSessionLogService } from './workout-session-log/workout-session-log.service';

@Module({
  imports: [UserQuestModule, XpModule, WorkoutPlanModule],
  providers: [
    WorkoutSessionResolver,
    WorkoutSessionService,
    WorkoutSessionLogResolver,
    WorkoutSessionLogService,
  ],
  exports: [WorkoutSessionService, WorkoutSessionLogService],
})
export class WorkoutSessionModule {}
