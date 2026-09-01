import { Module } from '@nestjs/common';
import { WorkoutPlanService } from './workout-plan.service';
import { WorkoutPlanResolver } from './workout-plan.resolver';
import { WorkoutPlanExerciseResolver } from './workout-plan-exercise/workout-plan-exercise.resolver';

@Module({
  providers: [
    WorkoutPlanResolver,
    WorkoutPlanExerciseResolver,
    WorkoutPlanService,
  ],
  exports: [WorkoutPlanService],
})
export class WorkoutPlanModule {}
