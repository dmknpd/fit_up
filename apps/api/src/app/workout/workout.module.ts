import { Module } from '@nestjs/common';
import { WorkoutPlanModule } from './workout-plan/workout-plan.module';
import { WorkoutPlanExerciseModule } from './workout-plan-exercise/workout-plan-exercise.module';
import { WorkoutSessionModule } from './workout-session/workout-session.module';
import { WorkoutSessionLogModule } from './workout-session-log/workout-session-log.module';

@Module({
  imports: [
    WorkoutPlanModule,
    WorkoutPlanExerciseModule,
    WorkoutSessionModule,
    WorkoutSessionLogModule,
  ],
  exports: [
    WorkoutPlanModule,
    WorkoutPlanExerciseModule,
    WorkoutSessionModule,
    WorkoutSessionLogModule,
  ],
})
export class WorkoutModule {}
