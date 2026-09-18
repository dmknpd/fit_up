import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GqlAdminGuard } from '../../auth/gql-admin.guard';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { CreateQuestSlotInput } from './quest-slot.input';
import { QuestSlot } from './quest-slot.model';
import { QuestSlotService } from './quest-slot.service';

@Resolver(() => QuestSlot)
@UseGuards(GqlAuthGuard, GqlAdminGuard)
export class QuestSlotResolver {
  constructor(private readonly questSlotService: QuestSlotService) {}

  @Query(() => [QuestSlot])
  questSlots() {
    return this.questSlotService.findMany();
  }

  @Mutation(() => QuestSlot)
  createQuestSlot(@Args('input') input: CreateQuestSlotInput) {
    return this.questSlotService.create(input);
  }

  @Mutation(() => QuestSlot)
  deleteQuestSlot(@Args('id') id: string) {
    return this.questSlotService.delete(id);
  }
}
