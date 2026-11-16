import { UseGuards } from '@nestjs/common';
import {
  Args,
  Context,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { GqlAdminGuard } from '../../auth/gql-admin.guard';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import type { GraphQLContext } from '../../auth/auth.types';
import { ownershipKey } from '../../graphql/data-loader/ownership.loader';
import { CurrentUser } from '../../auth/current-user.decorator';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { Cat, CatsPage } from './cat.model';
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

  @Mutation(() => Cat)
  @UseGuards(GqlAdminGuard)
  createCat(
    @CurrentUser('id') adminId: string,
    @Args('input') input: CreateCatInput,
  ) {
    return this.catService.create(adminId, input);
  }

  @Mutation(() => Cat)
  @UseGuards(GqlAdminGuard)
  deleteCat(@CurrentUser('id') adminId: string, @Args('id') id: string) {
    return this.catService.delete(adminId, id);
  }

  @Mutation(() => Cat)
  @UseGuards(GqlAdminGuard)
  setDefaultCat(@Args('id') id: string) {
    return this.catService.setDefault(id);
  }

  @Mutation(() => Cat)
  @UseGuards(GqlAdminGuard)
  updateCat(
    @CurrentUser('id') adminId: string,
    @Args('input') input: UpdateCatInput,
  ) {
    return this.catService.update(adminId, input);
  }

  // Resolve Fields
  @ResolveField(() => Boolean)
  isOwned(
    @CurrentUser('id') userId: string,
    @Parent() cat: Cat,
    @Context() context: GraphQLContext,
  ) {
    return context.loaders.userCatOwnedLoader.load(
      ownershipKey(userId, cat.id),
    );
  }
}
