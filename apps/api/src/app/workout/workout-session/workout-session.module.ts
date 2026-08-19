import { Module } from '@nestjs/common';
import { WorkoutSessionResolver } from './workout-session.resolver';
import { WorkoutSessionService } from './workout-session.service';

@Module({
  providers: [WorkoutSessionResolver, WorkoutSessionService],
  exports: [WorkoutSessionService],
})
export class WorkoutSessionModule {}
