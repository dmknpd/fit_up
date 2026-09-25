import { graphql } from '@/lib/graphql/__generated__';

export const QuestSlotForm_QuestSlot = graphql(`
  fragment QuestSlotForm_QuestSlot on QuestSlot {
    id
    type
  }
`);

export const CreateQuestSlotMutation = graphql(`
  mutation CreateQuestSlot($input: CreateQuestSlotInput!) {
    createQuestSlot(input: $input) {
      ...QuestSlotForm_QuestSlot
    }
  }
`);
