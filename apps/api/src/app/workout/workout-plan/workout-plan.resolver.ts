import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { GqlAdminGuard } from '../../auth/gql-admin.guard';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { CurrentUser } from '../../auth/current-user.decorator';
import {
  WorkoutPlan,
  WorkoutPlanOption,
  WorkoutPlansPage,
} from './workout-plan.model';
import {
  CreateWorkoutPlanInput,
  UpdateWorkoutPlanInput,
} from './workout-plan.input';
import { WorkoutPlanService } from './workout-plan.service';

@Resolver(() => WorkoutPlan)
@UseGuards(GqlAuthGuard)
export class WorkoutPlanResolver {
  constructor(private readonly workoutPlanService: WorkoutPlanService) {}

  @Query(() => WorkoutPlansPage)
  workoutPlans(@Args() pagination: PaginationArgs) {
    return this.workoutPlanService.findPaginated(pagination);
  }

  @Query(() => WorkoutPlan)
  workoutPlan(@Args('slug') slug: string) {
    return this.workoutPlanService.findOneBySlug(slug);
  }

  @Query(() => [WorkoutPlanOption])
  workoutPlanOptions() {
    return this.workoutPlanService.findOptions();
  }

  @Mutation(() => WorkoutPlan)
  @UseGuards(GqlAdminGuard)
  createWorkoutPlan(
    @CurrentUser('id') adminId: string,
    @Args('input') input: CreateWorkoutPlanInput,
  ) {
    return this.workoutPlanService.create(input, adminId);
  }

  @Mutation(() => WorkoutPlan)
  @UseGuards(GqlAdminGuard)
  updateWorkoutPlan(
    @CurrentUser('id') adminId: string,
    @Args('input') input: UpdateWorkoutPlanInput,
  ) {
    return this.workoutPlanService.update(input, adminId);
  }

  @Mutation(() => WorkoutPlan)
  @UseGuards(GqlAdminGuard)
  async deleteWorkoutPlan(
    @CurrentUser('id') adminId: string,
    @Args('id') id: string,
  ) {
    return this.workoutPlanService.delete(id, adminId);
  }
}
