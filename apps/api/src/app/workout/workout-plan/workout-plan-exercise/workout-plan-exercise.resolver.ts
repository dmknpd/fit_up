import { UseGuards } from '@nestjs/common';
import {
  Context,
  Float,
  Parent,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { CurrentUser } from '../../../auth/current-user.decorator';
import type { GraphQLContext } from '../../../auth/auth.types';
import { GqlAuthGuard } from '../../../auth/gql-auth.guard';
import { WorkoutPlanExercise } from './workout-plan-exercise.model';

@Resolver(() => WorkoutPlanExercise)
@UseGuards(GqlAuthGuard)
export class WorkoutPlanExerciseResolver {
  @ResolveField(() => Float, { nullable: true })
  lastWeight(
    @Parent() planExercise: WorkoutPlanExercise,
    @CurrentUser('id') userId: string,
    @Context() context: GraphQLContext,
  ) {
    return context.loaders.exerciseLastWeightLoader.load({
      userId,
      exerciseId: planExercise.exercise.id,
    });
  }
}
