import { graphql } from '@/lib/graphql/__generated__';

export const UserQuestListItem_UserQuest = graphql(`
  fragment UserQuestListItem_UserQuest on UserQuest {
    id
    expiresAt
    completedAt
    xpAwarded
    progress
    quest {
      ...QuestListItem_Quest
    }
  }
`);

export const GetMyQuestsQuery = graphql(`
  query MyQuests {
    myQuests {
      ...UserQuestListItem_UserQuest
    }
  }
`);
