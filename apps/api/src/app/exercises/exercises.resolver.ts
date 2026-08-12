import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { CreateExerciseInput } from './exercises.input';
import { Exercise } from './exercises.model';
import { ExercisesService } from './exercises.service';

@Resolver(() => Exercise)
@UseGuards(GqlAuthGuard)
export class ExercisesResolver {
  constructor(private readonly exercisesService: ExercisesService) {}

  @Mutation(() => Exercise)
  async createExercise(@Args('input') input: CreateExerciseInput) {
    return this.exercisesService.create(input);
  }

  @Mutation(() => Exercise)
  async deleteExercise(@Args('id') id: string) {
    return this.exercisesService.delete(id);
  }
}
