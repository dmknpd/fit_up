import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GqlAdminGuard } from '../../auth/gql-admin.guard';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { CurrentUser } from '../../auth/current-user.decorator';
import { MuscleGroup } from './muscle-group.model';
import {
  CreateMuscleGroupInput,
  UpdateMuscleGroupInput,
} from './muscle-group.input';
import { MuscleGroupService } from './muscle-group.service';

@Resolver(() => MuscleGroup)
@UseGuards(GqlAuthGuard)
export class MuscleGroupResolver {
  constructor(private readonly muscleGroupService: MuscleGroupService) {}

  @Query(() => [MuscleGroup])
  muscleGroups() {
    return this.muscleGroupService.findMany();
  }

  @Mutation(() => MuscleGroup)
  @UseGuards(GqlAdminGuard)
  createMuscleGroup(
    @CurrentUser('id') adminId: string,
    @Args('input') input: CreateMuscleGroupInput,
  ) {
    return this.muscleGroupService.create(input, adminId);
  }

  @Mutation(() => MuscleGroup)
  @UseGuards(GqlAdminGuard)
  deleteMuscleGroup(
    @CurrentUser('id') adminId: string,
    @Args('id') id: string,
  ) {
    return this.muscleGroupService.delete(id, adminId);
  }

  @Mutation(() => MuscleGroup)
  @UseGuards(GqlAdminGuard)
  updateMuscleGroup(
    @CurrentUser('id') adminId: string,
    @Args('input') input: UpdateMuscleGroupInput,
  ) {
    return this.muscleGroupService.update(input, adminId);
  }
}
