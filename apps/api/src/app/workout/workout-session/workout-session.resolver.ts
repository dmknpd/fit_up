import { UseGuards } from '@nestjs/common';
import {
  Args,
  Int,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { CurrentUser } from '../../auth/current-user.decorator';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { WorkoutPlan } from '../workout-plan/workout-plan.model';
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

  @Query(() => WorkoutSession, { nullable: true })
  activeWorkoutSession(@CurrentUser('id') userId: string) {
    return this.workoutSessionService.findActive(userId);
  }

  @Mutation(() => WorkoutSession)
  startWorkoutSession(
    @CurrentUser('id') userId: string,
    @Args('input') input: StartWorkoutSessionInput,
  ) {
    return this.workoutSessionService.start(userId, input);
  }

  @Mutation(() => WorkoutSession)
  endWorkoutSession(
    @CurrentUser('id') userId: string,
    @Args('input') input: EndWorkoutSessionInput,
  ) {
    return this.workoutSessionService.end(userId, input.id);
  }

  // Resolve Fields
  @ResolveField(() => WorkoutPlan)
  workoutPlan(@Parent() session: WorkoutSession) {
    return this.workoutSessionService.workoutPlan(session);
  }

  @ResolveField(() => Int)
  xpProgress(@Parent() session: WorkoutSession) {
    return this.workoutSessionService.xpProgress(session);
  }
}
