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
import { Accessory, AccessoriesPage } from './accessory.model';
import { CreateAccessoryInput, UpdateAccessoryInput } from './accessory.input';
import { AccessoryService } from './accessory.service';

@Resolver(() => Accessory)
@UseGuards(GqlAuthGuard)
export class AccessoryResolver {
  constructor(private readonly accessoryService: AccessoryService) {}

  @Query(() => AccessoriesPage)
  accessories(@Args() pagination: PaginationArgs) {
    return this.accessoryService.findPaginated(pagination);
  }

  @Mutation(() => Accessory)
  @UseGuards(GqlAdminGuard)
  createAccessory(
    @CurrentUser('id') adminId: string,
    @Args('input') input: CreateAccessoryInput,
  ) {
    return this.accessoryService.create(adminId, input);
  }

  @Mutation(() => Accessory)
  @UseGuards(GqlAdminGuard)
  deleteAccessory(@CurrentUser('id') adminId: string, @Args('id') id: string) {
    return this.accessoryService.delete(adminId, id);
  }

  @Mutation(() => Accessory)
  @UseGuards(GqlAdminGuard)
  updateAccessory(
    @CurrentUser('id') adminId: string,
    @Args('input') input: UpdateAccessoryInput,
  ) {
    return this.accessoryService.update(adminId, input);
  }

  // Resolve Fields
  @ResolveField(() => Boolean)
  isOwned(
    @CurrentUser('id') userId: string,
    @Parent() accessory: Accessory,
    @Context() context: GraphQLContext,
  ) {
    return context.loaders.userAccessoryOwnedLoader.load(
      ownershipKey(userId, accessory.id),
    );
  }
}
