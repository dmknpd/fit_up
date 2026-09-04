import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../../../auth/current-user.decorator';
import { GqlAuthGuard } from '../../../auth/gql-auth.guard';
import { ExerciseLastMetrics } from './workout-session-log.model';
import {
  ExerciseLastMetricsInput,
  LogWorkoutSetInput,
} from './workout-session-log.input';
import { WorkoutSessionLog } from './workout-session-log.model';
import { WorkoutSessionLogService } from './workout-session-log.service';

@Resolver(() => WorkoutSessionLog)
@UseGuards(GqlAuthGuard)
export class WorkoutSessionLogResolver {
  constructor(
    private readonly workoutSessionLogService: WorkoutSessionLogService,
  ) {}

  @Mutation(() => WorkoutSessionLog)
  completeWorkoutSet(
    @CurrentUser('id') userId: string,
    @Args('input') input: LogWorkoutSetInput,
  ) {
    return this.workoutSessionLogService.completeSet(userId, input);
  }

  @Query(() => ExerciseLastMetrics)
  myExerciseLastMetrics(
    @CurrentUser('id') userId: string,
    @Args('input') input: ExerciseLastMetricsInput,
  ) {
    return this.workoutSessionLogService.findLastMetrics(userId, input);
  }
}
