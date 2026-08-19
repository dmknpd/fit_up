import { graphql } from '@/lib/graphql/__generated__';

export const WorkoutPlanListItem_WorkoutPlan = graphql(`
  fragment WorkoutPlanListItem_WorkoutPlan on WorkoutPlan {
    id
    title
    imagePath
    xpReward
    exercises {
      id
      exercise {
        id
        name
      }
    }
  }
`);
