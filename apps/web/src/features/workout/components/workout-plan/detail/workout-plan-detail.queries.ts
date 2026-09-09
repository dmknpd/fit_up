import { graphql } from '@/lib/graphql/__generated__';

export const WorkoutPlanDetail_WorkoutPlan = graphql(`
  fragment WorkoutPlanDetail_WorkoutPlan on WorkoutPlan {
    id
    slug
    title
    description
    imagePath
    xpReward
    createdAt
    updatedAt
    exercises {
      id
      orderIndex
      targetSets
      targetReps
      targetDurationSeconds
      restSeconds
      exercise {
        id
        slug
        name
        imagePath
      }
    }
  }
`);

export const GetWorkoutPlanDetailQuery = graphql(`
  query WorkoutPlanDetail($slug: String!) {
    workoutPlan(slug: $slug) {
      ...WorkoutPlanDetail_WorkoutPlan
    }
  }
`);
