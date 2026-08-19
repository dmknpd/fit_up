import { Module } from '@nestjs/common';
import { WorkoutPlanExerciseResolver } from './workout-plan-exercise.resolver';
import { WorkoutPlanExerciseService } from './workout-plan-exercise.service';

@Module({
  providers: [WorkoutPlanExerciseResolver, WorkoutPlanExerciseService],
  exports: [WorkoutPlanExerciseService],
})
export class WorkoutPlanExerciseModule {}
