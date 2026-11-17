import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../auth/current-user.decorator';
import { GqlAdminGuard } from '../auth/gql-admin.guard';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { PaginationArgs } from '../../common/graphql/pagination.args';
import { CreateQuestInput, UpdateQuestInput } from './quest.input';
import { Quest, QuestsPage } from './quest.model';
import { QuestService } from './quest.service';

@Resolver(() => Quest)
@UseGuards(GqlAuthGuard)
export class QuestResolver {
  constructor(private readonly questService: QuestService) {}

  @Query(() => QuestsPage)
  quests(@Args() pagination: PaginationArgs) {
    return this.questService.findPaginated(pagination);
  }

  @Query(() => Quest)
  quest(@Args('slug') slug: string) {
    return this.questService.findOneBySlug(slug);
  }

  @Mutation(() => Quest)
  @UseGuards(GqlAdminGuard)
  createQuest(
    @CurrentUser('id') adminId: string,
    @Args('input') input: CreateQuestInput,
  ) {
    return this.questService.create(input, adminId);
  }

  @Mutation(() => Quest)
  @UseGuards(GqlAdminGuard)
  updateQuest(
    @CurrentUser('id') adminId: string,
    @Args('input') input: UpdateQuestInput,
  ) {
    return this.questService.update(input, adminId);
  }

  @Mutation(() => Quest)
  @UseGuards(GqlAdminGuard)
  deleteQuest(@CurrentUser('id') adminId: string, @Args('id') id: string) {
    return this.questService.delete(id, adminId);
  }
}
