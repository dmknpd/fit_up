import { Module } from '@nestjs/common';
import { XpModule } from '../xp/xp.module';
import { ActiveWorkoutSessionResolver } from './workout-session/active-workout-session.resolver';
import { WorkoutPlanResolver } from './workout-plan/workout-plan.resolver';
import { WorkoutPlanService } from './workout-plan/workout-plan.service';
import { WorkoutSessionLogResolver } from './workout-session/workout-session-log/workout-session-log.resolver';
import { WorkoutSessionLogService } from './workout-session/workout-session-log/workout-session-log.service';
import { WorkoutSessionResolver } from './workout-session/workout-session.resolver';
import { WorkoutSessionService } from './workout-session/workout-session.service';

@Module({
  imports: [XpModule],
  providers: [
    WorkoutPlanResolver,
    WorkoutPlanService,
    WorkoutSessionResolver,
    ActiveWorkoutSessionResolver,
    WorkoutSessionService,
    WorkoutSessionLogResolver,
    WorkoutSessionLogService,
  ],
  exports: [
    WorkoutPlanService,
    WorkoutSessionService,
    WorkoutSessionLogService,
  ],
})
export class WorkoutModule {}
