import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { GqlAdminGuard } from '../../auth/gql-admin.guard';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { WorkoutPlan } from './workout-plan.model';
import { CreateWorkoutPlanInput } from './workout-plan.input';
import { WorkoutPlanService } from './workout-plan.service';

@Resolver(() => WorkoutPlan)
@UseGuards(GqlAuthGuard)
export class WorkoutPlanResolver {
  constructor(private readonly workoutPlanService: WorkoutPlanService) {}

  @Mutation(() => WorkoutPlan)
  @UseGuards(GqlAdminGuard)
  createWorkoutPlan(@Args('input') input: CreateWorkoutPlanInput) {
    return this.workoutPlanService.create(input);
  }
}
