import { Module } from '@nestjs/common';
import { XpTransactionModule } from '../xp/xp-transaction/xp-transaction.module';
import { ActiveWorkoutSessionResolver } from './workout-session/active-workout-session.resolver';
import { WorkoutPlanResolver } from './workout-plan/workout-plan.resolver';
import { WorkoutPlanService } from './workout-plan/workout-plan.service';
import { WorkoutSessionLogResolver } from './workout-session/workout-session-log/workout-session-log.resolver';
import { WorkoutSessionLogService } from './workout-session/workout-session-log/workout-session-log.service';
import { WorkoutSessionResolver } from './workout-session/workout-session.resolver';
import { WorkoutSessionService } from './workout-session/workout-session.service';

@Module({
  imports: [XpTransactionModule],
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
