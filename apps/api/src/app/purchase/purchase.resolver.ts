import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../auth/current-user.decorator';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { AccessoryPurchaseResult, CatPurchaseResult } from './purchase.model';
import { PurchaseService } from './purchase.service';

@Resolver()
@UseGuards(GqlAuthGuard)
export class PurchaseResolver {
  constructor(private readonly purchaseService: PurchaseService) {}

  @Mutation(() => CatPurchaseResult)
  purchaseCat(
    @CurrentUser('id') userId: string,
    @Args('catId', { type: () => ID }) catId: string,
  ) {
    return this.purchaseService.purchaseCat(userId, catId);
  }

  @Mutation(() => AccessoryPurchaseResult)
  purchaseAccessory(
    @CurrentUser('id') userId: string,
    @Args('accessoryId', { type: () => ID }) accessoryId: string,
  ) {
    return this.purchaseService.purchaseAccessory(userId, accessoryId);
  }
}
