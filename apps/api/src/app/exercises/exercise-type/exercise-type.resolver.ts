import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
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
  createExerciseType(@Args('input') input: CreateExerciseTypeInput) {
    return this.exerciseTypeService.create(input);
  }

  @Mutation(() => ExerciseType)
  deleteExerciseType(@Args('id') id: string) {
    return this.exerciseTypeService.delete(id);
  }

  @Mutation(() => ExerciseType)
  updateExerciseType(@Args('input') input: UpdateExerciseTypeInput) {
    return this.exerciseTypeService.update(input);
  }
}
