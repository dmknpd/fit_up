import { Module } from '@nestjs/common';
import { WorkoutPlanService } from './workout-plan.service';
import { WorkoutPlanResolver } from './workout-plan.resolver';

@Module({
  providers: [WorkoutPlanResolver, WorkoutPlanService],
  exports: [WorkoutPlanService],
})
export class WorkoutPlanModule {}
