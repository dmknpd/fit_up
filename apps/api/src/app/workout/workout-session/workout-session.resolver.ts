import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../../auth/current-user.decorator';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import {
  EndWorkoutSessionInput,
  StartWorkoutSessionInput,
} from './workout-session.input';
import { WorkoutSession } from './workout-session.model';
import { WorkoutSessionService } from './workout-session.service';

@Resolver(() => WorkoutSession)
@UseGuards(GqlAuthGuard)
export class WorkoutSessionResolver {
  constructor(private readonly workoutSessionService: WorkoutSessionService) {}

  @Query(() => WorkoutSession)
  workoutSession(@CurrentUser('id') userId: string, @Args('id') id: string) {
    return this.workoutSessionService.findOne(userId, id);
  }

  @Mutation(() => WorkoutSession)
  startWorkoutSession(
    @CurrentUser('id') userId: string,
    @Args('input') input: StartWorkoutSessionInput,
  ) {
    return this.workoutSessionService.create(userId, input);
  }

  @Mutation(() => WorkoutSession)
  endWorkoutSession(
    @CurrentUser('id') userId: string,
    @Args('input') input: EndWorkoutSessionInput,
  ) {
    return this.workoutSessionService.end(userId, input.id);
  }
}
