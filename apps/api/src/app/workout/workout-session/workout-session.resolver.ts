import { UseGuards } from '@nestjs/common';
import {
  Args,
  Context,
  Int,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { CurrentUser } from '../../auth/current-user.decorator';
import type { GraphQLContext } from '../../auth/auth.types';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { WorkoutPlan } from '../workout-plan/workout-plan.model';
import {
  EndWorkoutSessionInput,
  StartWorkoutSessionInput,
} from './workout-session.input';
import { WorkoutSession, WorkoutSessionsPage } from './workout-session.model';
import { LogWorkoutSetInput } from './workout-session-log/workout-session-log.input';
import { WorkoutSessionLog } from './workout-session-log/workout-session-log.model';
import { WorkoutSessionService } from './workout-session.service';

@Resolver(() => WorkoutSession)
@UseGuards(GqlAuthGuard)
export class WorkoutSessionResolver {
  constructor(private readonly workoutSessionService: WorkoutSessionService) {}

  @Query(() => WorkoutSession)
  workoutSession(@CurrentUser('id') userId: string, @Args('id') id: string) {
    return this.workoutSessionService.findByIdOrThrow(userId, id);
  }

  @Query(() => WorkoutSessionsPage)
  workoutSessions(
    @CurrentUser('id') userId: string,
    @Args() pagination: PaginationArgs,
  ) {
    return this.workoutSessionService.findPaginated(userId, pagination);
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

  @Mutation(() => WorkoutSessionLog)
  completeWorkoutSet(
    @CurrentUser('id') userId: string,
    @Args('input') input: LogWorkoutSetInput,
  ) {
    return this.workoutSessionService.completeSet(userId, input);
  }

  // Resolve Fields
  @ResolveField(() => WorkoutPlan)
  workoutPlan(
    @Parent() session: WorkoutSession,
    @Context() context: GraphQLContext,
  ) {
    return context.loaders.workoutPlanLoader.load(session.workoutPlanId);
  }

  @ResolveField(() => [WorkoutSessionLog])
  logs(@Parent() session: WorkoutSession, @Context() context: GraphQLContext) {
    return context.loaders.logsLoader.load(session.id);
  }

  @ResolveField(() => Int)
  async xpProgress(@Parent() session: WorkoutSession) {
    // Recalculate XP only for active sessions; completed sessions use stored XP.
    if (session.endedAt) {
      return session.xpAwarded;
    }

    const { xpAwarded } = await this.workoutSessionService.calculateProgress(
      session.workoutPlanId,
      session.id,
    );

    return xpAwarded;
  }
}
