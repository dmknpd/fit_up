import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GqlAdminGuard } from '../../auth/gql-admin.guard';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { Cat } from './cat.model';
import { CreateCatInput, UpdateCatInput } from './cat.input';
import { CatService } from './cat.service';

@Resolver(() => Cat)
@UseGuards(GqlAuthGuard)
export class CatResolver {
  constructor(private readonly catService: CatService) {}

  @Query(() => [Cat])
  cats() {
    return this.catService.findMany();
  }

  @Mutation(() => Cat)
  @UseGuards(GqlAdminGuard)
  createCat(@Args('input') input: CreateCatInput) {
    return this.catService.create(input);
  }

  @Mutation(() => Cat)
  @UseGuards(GqlAdminGuard)
  deleteCat(@Args('id') id: string) {
    return this.catService.delete(id);
  }

  @Mutation(() => Cat)
  @UseGuards(GqlAdminGuard)
  updateCat(@Args('input') input: UpdateCatInput) {
    return this.catService.update(input);
  }
}
