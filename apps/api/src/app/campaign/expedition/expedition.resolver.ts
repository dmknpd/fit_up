import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../../auth/current-user.decorator';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { Expedition, ExpeditionEstimate } from './expedition.model';
import { ExpeditionService } from './expedition.service';

@Resolver(() => Expedition)
@UseGuards(GqlAuthGuard)
export class ExpeditionResolver {
  constructor(private readonly expeditionService: ExpeditionService) {}

  @Query(() => ExpeditionEstimate)
  expeditionEstimate(
    @CurrentUser('id') userId: string,
    @Args('locationId', { type: () => ID }) locationId: string,
  ) {
    return this.expeditionService.estimate(userId, locationId);
  }

  @Mutation(() => Expedition)
  startExpedition(
    @CurrentUser('id') userId: string,
    @Args('locationId', { type: () => ID }) locationId: string,
  ) {
    return this.expeditionService.start(userId, locationId);
  }
}
