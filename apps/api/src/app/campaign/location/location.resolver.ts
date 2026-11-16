import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GqlAdminGuard } from '../../auth/gql-admin.guard';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { CurrentUser } from '../../auth/current-user.decorator';
import { CreateLocationInput, UpdateLocationInput } from './location.input';
import { Location } from './location.model';
import { LocationService } from './location.service';

@Resolver(() => Location)
@UseGuards(GqlAuthGuard)
export class LocationResolver {
  constructor(private readonly locationService: LocationService) {}

  @Query(() => [Location])
  locations() {
    return this.locationService.findAll();
  }

  @Query(() => Location)
  location(@Args('id', { type: () => ID }) id: string) {
    return this.locationService.findByIdOrThrow(id);
  }

  @Mutation(() => Location)
  @UseGuards(GqlAdminGuard)
  createLocation(
    @CurrentUser('id') adminId: string,
    @Args('input') input: CreateLocationInput,
  ) {
    return this.locationService.create(input, adminId);
  }

  @Mutation(() => Location)
  @UseGuards(GqlAdminGuard)
  updateLocation(
    @CurrentUser('id') adminId: string,
    @Args('input') input: UpdateLocationInput,
  ) {
    return this.locationService.update(input, adminId);
  }

  @Mutation(() => Location)
  @UseGuards(GqlAdminGuard)
  deleteLocation(@CurrentUser('id') adminId: string, @Args('id') id: string) {
    return this.locationService.delete(id, adminId);
  }
}
