import { Module } from '@nestjs/common';
import { WorkoutSessionLogResolver } from './workout-session-log.resolver';
import { WorkoutSessionLogService } from './workout-session-log.service';

@Module({
  providers: [WorkoutSessionLogResolver, WorkoutSessionLogService],
  exports: [WorkoutSessionLogService],
})
export class WorkoutSessionLogModule {}
