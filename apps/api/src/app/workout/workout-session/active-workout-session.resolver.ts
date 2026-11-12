import { UseGuards } from '@nestjs/common';
import { Context, Int, Parent, ResolveField, Resolver } from '@nestjs/graphql';
import type { GraphQLContext } from '../../auth/auth.types';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { WorkoutPlan } from '../workout-plan/workout-plan.model';
import { WorkoutSessionLog } from './workout-session-log/workout-session-log.model';
import { ActiveWorkoutSession } from './workout-session.model';
import { WorkoutSessionService } from './workout-session.service';

@Resolver(() => ActiveWorkoutSession)
@UseGuards(GqlAuthGuard)
export class ActiveWorkoutSessionResolver {
  constructor(private readonly workoutSessionService: WorkoutSessionService) {}

  // Resolve Fields
  @ResolveField(() => WorkoutPlan)
  workoutPlan(
    @Parent() session: ActiveWorkoutSession,
    @Context() context: GraphQLContext,
  ) {
    return context.loaders.workoutPlanLoader.load(session.workoutPlanId);
  }

  @ResolveField(() => [WorkoutSessionLog])
  logs(
    @Parent() session: ActiveWorkoutSession,
    @Context() context: GraphQLContext,
  ) {
    return context.loaders.logsLoader.load(session.id);
  }

  @ResolveField(() => Int)
  async xpProgress(@Parent() session: ActiveWorkoutSession) {
    const { xpAwarded } = await this.workoutSessionService.calculateProgress(
      session.workoutPlanId,
      session.id,
    );

    return xpAwarded;
  }
}
