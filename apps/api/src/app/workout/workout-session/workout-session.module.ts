import { Module } from '@nestjs/common';
import { WorkoutPlanModule } from '../workout-plan/workout-plan.module';
import { WorkoutSessionResolver } from './workout-session.resolver';
import { WorkoutSessionService } from './workout-session.service';
import { WorkoutSessionLogResolver } from './workout-session-log/workout-session-log.resolver';
import { WorkoutSessionLogService } from './workout-session-log/workout-session-log.service';

@Module({
  imports: [WorkoutPlanModule],
  providers: [
    WorkoutSessionResolver,
    WorkoutSessionService,
    WorkoutSessionLogResolver,
    WorkoutSessionLogService,
  ],
  exports: [WorkoutSessionService, WorkoutSessionLogService],
})
export class WorkoutSessionModule {}
