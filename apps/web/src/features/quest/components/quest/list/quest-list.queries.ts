import { graphql } from '@/lib/graphql/__generated__';

export const QuestListItem_Quest = graphql(`
  fragment QuestListItem_Quest on Quest {
    id
    slug
    title
    type
    goal
    targetValue
    xpReward
  }
`);

export const GetQuestsQuery = graphql(`
  query Quests {
    quests {
      ...QuestListItem_Quest
    }
  }
`);
