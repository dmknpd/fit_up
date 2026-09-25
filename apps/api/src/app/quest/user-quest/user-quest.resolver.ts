import { UseGuards } from '@nestjs/common';
import { Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../../auth/current-user.decorator';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { UserQuest } from './user-quest.model';
import { UserQuestService } from './user-quest.service';

@Resolver(() => UserQuest)
@UseGuards(GqlAuthGuard)
export class UserQuestResolver {
  constructor(private readonly userQuestService: UserQuestService) {}

  @Query(() => [UserQuest])
  async myQuests(@CurrentUser('id') userId: string) {
    await this.userQuestService.refillQuestSlots(userId);

    return this.userQuestService.findActiveWithProgress(userId);
  }
}
