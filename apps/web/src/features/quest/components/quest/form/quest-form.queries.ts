import { graphql } from '@/lib/graphql/__generated__';

export const QuestForm_Quest = graphql(`
  fragment QuestForm_Quest on Quest {
    id
    title
    slug
    description
    type
    goal
    targetValue
    xpReward
    workoutPlanId
    exerciseId
    createdAt
  }
`);

export const CreateQuestMutation = graphql(`
  mutation CreateQuest($input: CreateQuestInput!) {
    createQuest(input: $input) {
      ...QuestForm_Quest
    }
  }
`);

export const UpdateQuestMutation = graphql(`
  mutation UpdateQuest($input: UpdateQuestInput!) {
    updateQuest(input: $input) {
      ...QuestForm_Quest
    }
  }
`);

export const GetQuestQuery = graphql(`
  query Quest($slug: String!) {
    quest(slug: $slug) {
      ...QuestForm_Quest
    }
  }
`);
