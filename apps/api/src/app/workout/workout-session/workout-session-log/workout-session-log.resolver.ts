import { UseGuards } from '@nestjs/common';
import { Args, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../../../auth/current-user.decorator';
import { GqlAuthGuard } from '../../../auth/gql-auth.guard';
import { ExerciseLastMetricsInput } from './workout-session-log.input';
import {
  ExerciseLastMetrics,
  WorkoutSessionLog,
} from './workout-session-log.model';
import { WorkoutSessionLogService } from './workout-session-log.service';

@Resolver(() => WorkoutSessionLog)
@UseGuards(GqlAuthGuard)
export class WorkoutSessionLogResolver {
  constructor(
    private readonly workoutSessionLogService: WorkoutSessionLogService,
  ) {}

  @Query(() => ExerciseLastMetrics)
  myExerciseLastMetrics(
    @CurrentUser('id') userId: string,
    @Args('input') input: ExerciseLastMetricsInput,
  ) {
    return this.workoutSessionLogService.findLastMetrics(userId, input);
  }
}
