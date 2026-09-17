import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GqlAdminGuard } from '../../auth/gql-admin.guard';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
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
  createMuscleGroup(@Args('input') input: CreateMuscleGroupInput) {
    return this.muscleGroupService.create(input);
  }

  @Mutation(() => MuscleGroup)
  @UseGuards(GqlAdminGuard)
  deleteMuscleGroup(@Args('id') id: string) {
    return this.muscleGroupService.delete(id);
  }

  @Mutation(() => MuscleGroup)
  @UseGuards(GqlAdminGuard)
  updateMuscleGroup(@Args('input') input: UpdateMuscleGroupInput) {
    return this.muscleGroupService.update(input);
  }
}
