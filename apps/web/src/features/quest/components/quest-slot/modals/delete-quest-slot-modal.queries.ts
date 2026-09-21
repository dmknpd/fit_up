import { graphql } from '@/lib/graphql/__generated__';

export const DeleteQuestSlotMutation = graphql(`
  mutation DeleteQuestSlot($id: String!) {
    deleteQuestSlot(id: $id) {
      id
    }
  }
`);
