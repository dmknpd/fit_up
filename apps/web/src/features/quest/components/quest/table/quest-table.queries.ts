import { graphql } from '@/lib/graphql/__generated__';

export const QuestTable_Quest = graphql(`
  fragment QuestTable_Quest on Quest {
    id
    title
    slug
    type
    goal
    targetValue
    xpReward
    createdAt
  }
`);

export const GetQuestsQuery = graphql(`
  query Quests {
    quests {
      ...QuestTable_Quest
    }
  }
`);
