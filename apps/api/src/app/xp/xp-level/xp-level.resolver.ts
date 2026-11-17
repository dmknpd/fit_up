import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GqlAdminGuard } from '../../auth/gql-admin.guard';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { CurrentUser } from '../../auth/current-user.decorator';
import { XpLevel } from './xp-level.model';
import { CreateXpLevelInput, UpdateXpLevelInput } from './xp-level.input';
import { XpLevelService } from './xp-level.service';

@Resolver(() => XpLevel)
@UseGuards(GqlAuthGuard)
export class XpLevelResolver {
  constructor(private readonly xpLevelService: XpLevelService) {}

  @Query(() => [XpLevel])
  xpLevels() {
    return this.xpLevelService.findMany();
  }

  @Mutation(() => XpLevel)
  @UseGuards(GqlAdminGuard)
  createXpLevel(
    @CurrentUser('id') adminId: string,
    @Args('input') input: CreateXpLevelInput,
  ) {
    return this.xpLevelService.create(input, adminId);
  }

  @Mutation(() => XpLevel)
  @UseGuards(GqlAdminGuard)
  updateXpLevel(
    @CurrentUser('id') adminId: string,
    @Args('input') input: UpdateXpLevelInput,
  ) {
    return this.xpLevelService.update(input, adminId);
  }

  @Mutation(() => XpLevel)
  @UseGuards(GqlAdminGuard)
  deleteLastXpLevel(@CurrentUser('id') adminId: string) {
    return this.xpLevelService.deleteLast(adminId);
  }
}
