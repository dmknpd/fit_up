import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GqlAdminGuard } from '../../auth/gql-admin.guard';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { Accessory, AccessoriesPage, AccessoryOption } from './accessory.model';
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

  @Query(() => [AccessoryOption])
  accessoryOptions() {
    return this.accessoryService.findOptions();
  }

  @Mutation(() => Accessory)
  @UseGuards(GqlAdminGuard)
  createAccessory(@Args('input') input: CreateAccessoryInput) {
    return this.accessoryService.create(input);
  }

  @Mutation(() => Accessory)
  @UseGuards(GqlAdminGuard)
  deleteAccessory(@Args('id') id: string) {
    return this.accessoryService.delete(id);
  }

  @Mutation(() => Accessory)
  @UseGuards(GqlAdminGuard)
  updateAccessory(@Args('input') input: UpdateAccessoryInput) {
    return this.accessoryService.update(input);
  }
}
