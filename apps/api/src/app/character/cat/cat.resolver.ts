import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GqlAdminGuard } from '../../auth/gql-admin.guard';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { Cat, CatOption, CatsPage } from './cat.model';
import { CreateCatInput, UpdateCatInput } from './cat.input';
import { CatService } from './cat.service';

@Resolver(() => Cat)
@UseGuards(GqlAuthGuard)
export class CatResolver {
  constructor(private readonly catService: CatService) {}

  @Query(() => CatsPage)
  cats(@Args() pagination: PaginationArgs) {
    return this.catService.findPaginated(pagination);
  }

  @Query(() => [CatOption])
  catOptions() {
    return this.catService.findOptions();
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
  setDefaultCat(@Args('id') id: string) {
    return this.catService.setDefault(id);
  }

  @Mutation(() => Cat)
  @UseGuards(GqlAdminGuard)
  updateCat(@Args('input') input: UpdateCatInput) {
    return this.catService.update(input);
  }
}
