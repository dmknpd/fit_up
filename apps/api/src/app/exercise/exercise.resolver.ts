import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { PaginationArgs } from '../../common/graphql/pagination.args';
import { GqlAdminGuard } from '../auth/gql-admin.guard';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { CreateExerciseInput, UpdateExerciseInput } from './exercise.input';
import { Exercise, ExerciseOption, ExercisesPage } from './exercise.model';
import { ExercisesService } from './exercise.service';

@Resolver(() => Exercise)
@UseGuards(GqlAuthGuard)
export class ExercisesResolver {
  constructor(private readonly exercisesService: ExercisesService) {}

  @Query(() => ExercisesPage)
  async exercises(@Args() pagination: PaginationArgs) {
    return this.exercisesService.findPaginated(pagination);
  }

  @Query(() => Exercise)
  async exercise(@Args('slug') slug: string) {
    return this.exercisesService.findOneBySlug(slug);
  }

  @Query(() => [ExerciseOption])
  async exerciseOptions() {
    return this.exercisesService.findOptions();
  }

  @Mutation(() => Exercise)
  @UseGuards(GqlAdminGuard)
  async createExercise(
    @CurrentUser('id') adminId: string,
    @Args('input') input: CreateExerciseInput,
  ) {
    return this.exercisesService.create(input, adminId);
  }

  @Mutation(() => Exercise)
  @UseGuards(GqlAdminGuard)
  async deleteExercise(
    @CurrentUser('id') adminId: string,
    @Args('id') id: string,
  ) {
    return this.exercisesService.delete(id, adminId);
  }

  @Mutation(() => Exercise)
  @UseGuards(GqlAdminGuard)
  async updateExercise(
    @CurrentUser('id') adminId: string,
    @Args('input') input: UpdateExerciseInput,
  ) {
    return this.exercisesService.update(input, adminId);
  }
}
