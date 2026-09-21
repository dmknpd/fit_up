import { graphql } from '@/lib/graphql/__generated__';

export const QuestTable_Quest = graphql(`
  fragment QuestTable_Quest on Quest {
    id
    title
    slug
    description
    type
    goal
    targetValue
    xpReward
    workoutPlanId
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
