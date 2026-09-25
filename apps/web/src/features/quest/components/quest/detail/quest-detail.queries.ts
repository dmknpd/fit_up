import { graphql } from '@/lib/graphql/__generated__';

export const QuestDetail_Quest = graphql(`
  fragment QuestDetail_Quest on Quest {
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
    updatedAt
  }
`);

export const GetQuestDetailQuery = graphql(`
  query QuestDetail($slug: String!) {
    quest(slug: $slug) {
      ...QuestDetail_Quest
    }
  }
`);
