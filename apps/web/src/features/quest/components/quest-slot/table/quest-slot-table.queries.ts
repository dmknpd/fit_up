import { graphql } from '@/lib/graphql/__generated__';

export const QuestSlotTable_QuestSlot = graphql(`
  fragment QuestSlotTable_QuestSlot on QuestSlot {
    id
    type
    createdAt
    updatedAt
  }
`);

export const GetQuestSlotsQuery = graphql(`
  query QuestSlots {
    questSlots {
      ...QuestSlotTable_QuestSlot
    }
  }
`);
