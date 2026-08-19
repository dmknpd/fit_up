import { Module } from '@nestjs/common';
import { WorkoutPlanService } from './workout-plan.service';
import { WorkoutPlanExerciseService } from './workout-plan-exercise/workout-plan-exercise.service';
import { WorkoutPlanResolver } from './workout-plan.resolver';

@Module({
  providers: [
    WorkoutPlanResolver,
    WorkoutPlanService,
    WorkoutPlanExerciseService,
  ],
  exports: [WorkoutPlanService, WorkoutPlanExerciseService],
})
export class WorkoutPlanModule {}
