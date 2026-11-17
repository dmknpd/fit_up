import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GqlAdminGuard } from '../../auth/gql-admin.guard';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { CurrentUser } from '../../auth/current-user.decorator';
import { ExerciseType } from './exercise-type.model';
import {
  CreateExerciseTypeInput,
  UpdateExerciseTypeInput,
} from './exercise-type.input';
import { ExerciseTypeService } from './exercise-type.service';

@Resolver(() => ExerciseType)
@UseGuards(GqlAuthGuard)
export class ExerciseTypeResolver {
  constructor(private readonly exerciseTypeService: ExerciseTypeService) {}

  @Query(() => [ExerciseType])
  exerciseTypes() {
    return this.exerciseTypeService.findMany();
  }

  @Mutation(() => ExerciseType)
  @UseGuards(GqlAdminGuard)
  createExerciseType(
    @CurrentUser('id') adminId: string,
    @Args('input') input: CreateExerciseTypeInput,
  ) {
    return this.exerciseTypeService.create(input, adminId);
  }

  @Mutation(() => ExerciseType)
  @UseGuards(GqlAdminGuard)
  deleteExerciseType(
    @CurrentUser('id') adminId: string,
    @Args('id') id: string,
  ) {
    return this.exerciseTypeService.delete(id, adminId);
  }

  @Mutation(() => ExerciseType)
  @UseGuards(GqlAdminGuard)
  updateExerciseType(
    @CurrentUser('id') adminId: string,
    @Args('input') input: UpdateExerciseTypeInput,
  ) {
    return this.exerciseTypeService.update(input, adminId);
  }
}
