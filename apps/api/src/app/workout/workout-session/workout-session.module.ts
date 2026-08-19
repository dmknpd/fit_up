import { Module } from '@nestjs/common';
import { WorkoutSessionResolver } from './workout-session.resolver';
import { WorkoutSessionService } from './workout-session.service';
import { WorkoutSessionLogService } from './workout-session-log/workout-session-log.service';

@Module({
  providers: [
    WorkoutSessionResolver,
    WorkoutSessionService,
    WorkoutSessionLogService,
  ],
  exports: [WorkoutSessionService],
})
export class WorkoutSessionModule {}
