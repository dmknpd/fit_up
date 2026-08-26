import { ParseUUIDPipe, UseGuards } from '@nestjs/common';
import { Args, Float, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../../../auth/current-user.decorator';
import { GqlAuthGuard } from '../../../auth/gql-auth.guard';
import {
  ExerciseLastWeightInput,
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

  @Query(() => Float, { nullable: true })
  myExerciseLastWeight(
    @CurrentUser('id') userId: string,
    @Args('exerciseId') input: ExerciseLastWeightInput,
  ) {
    return this.workoutSessionLogService.findLastWeight(
      userId,
      input.exerciseId,
    );
  }
}
