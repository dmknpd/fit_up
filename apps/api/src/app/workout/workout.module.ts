import { Module } from '@nestjs/common';
import { WorkoutPlanModule } from './workout-plan/workout-plan.module';
import { WorkoutSessionModule } from './workout-session/workout-session.module';

@Module({
  imports: [WorkoutPlanModule, WorkoutSessionModule],
  exports: [WorkoutPlanModule, WorkoutSessionModule],
})
export class WorkoutModule {}
