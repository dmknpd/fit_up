import { UseGuards } from '@nestjs/common';
import { Args, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GqlAdminGuard } from '../../auth/gql-admin.guard';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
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

  @Query(() => XpLevel)
  xpLevel(@Args('level', { type: () => Int }) level: number) {
    return this.xpLevelService.findByIdOrThrow(level);
  }

  @Mutation(() => XpLevel)
  @UseGuards(GqlAdminGuard)
  createXpLevel(@Args('input') input: CreateXpLevelInput) {
    return this.xpLevelService.create(input);
  }

  @Mutation(() => XpLevel)
  @UseGuards(GqlAdminGuard)
  updateXpLevel(@Args('input') input: UpdateXpLevelInput) {
    return this.xpLevelService.update(input);
  }

  @Mutation(() => XpLevel)
  @UseGuards(GqlAdminGuard)
  deleteLastXpLevel() {
    return this.xpLevelService.deleteLast();
  }
}
