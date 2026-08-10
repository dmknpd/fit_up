import { UseGuards } from '@nestjs/common';
import { Resolver } from '@nestjs/graphql';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { Exercise } from './exercises.model';
import { ExercisesService } from './exercises.service';

@Resolver(() => Exercise)
@UseGuards(GqlAuthGuard)
export class ExercisesResolver {
  constructor(private readonly exercisesService: ExercisesService) {}
}
