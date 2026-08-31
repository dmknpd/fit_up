import { Module } from '@nestjs/common';
import { WorkoutSessionResolver } from './workout-session.resolver';
import { WorkoutSessionService } from './workout-session.service';
import { WorkoutSessionLogResolver } from './workout-session-log/workout-session-log.resolver';
import { WorkoutSessionLogService } from './workout-session-log/workout-session-log.service';

@Module({
  providers: [
    WorkoutSessionResolver,
    WorkoutSessionService,
    WorkoutSessionLogResolver,
    WorkoutSessionLogService,
  ],
  exports: [WorkoutSessionService, WorkoutSessionLogService],
})
export class WorkoutSessionModule {}
