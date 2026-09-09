import { graphql } from '@/lib/graphql/__generated__';

export const WorkoutPlanListItem_WorkoutPlan = graphql(`
  fragment WorkoutPlanListItem_WorkoutPlan on WorkoutPlan {
    id
    slug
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

export const GetWorkoutPlansQuery = graphql(`
  query WorkoutPlans($page: Int, $limit: Int) {
    workoutPlans(page: $page, limit: $limit) {
      items {
        ...WorkoutPlanListItem_WorkoutPlan
      }
      pagination {
        ...Pagination
      }
    }
  }
`);
