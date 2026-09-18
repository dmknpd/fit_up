import { UseGuards } from '@nestjs/common';
import {
  Context,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import type { GraphQLContext } from '../../auth/auth.types';
import { CurrentUser } from '../../auth/current-user.decorator';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { Quest } from '../quest.model';
import { UserQuest } from './user-quest.model';
import { UserQuestService } from './user-quest.service';

@Resolver(() => UserQuest)
@UseGuards(GqlAuthGuard)
export class UserQuestResolver {
  constructor(private readonly userQuestService: UserQuestService) {}

  @Query(() => [UserQuest])
  async myQuests(@CurrentUser('id') userId: string) {
    return this.userQuestService.findActive(userId);
  }

  @ResolveField(() => Quest)
  quest(@Parent() userQuest: UserQuest, @Context() context: GraphQLContext) {
    return context.loaders.questLoader.load(userQuest.questId);
  }
}
