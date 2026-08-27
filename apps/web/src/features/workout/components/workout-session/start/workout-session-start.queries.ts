import { graphql } from '@/lib/graphql/__generated__';

export const WorkoutSessionStart_WorkoutPlan = graphql(`
  fragment WorkoutSessionStart_WorkoutPlan on WorkoutPlan {
    id
    slug
    title
    exercises {
      id
      orderIndex
      targetSets
      targetReps
      targetDurationSeconds
      restSeconds
      exercise {
        id
        name
        slug
        imagePath
      }
    }
  }
`);

export const GetWorkoutPlanForSessionQuery = graphql(`
  query WorkoutSessionStartPlan($slug: String!) {
    workoutPlan(slug: $slug) {
      ...WorkoutSessionStart_WorkoutPlan
    }
  }
`);

export const StartWorkoutSessionMutation = graphql(`
  mutation StartWorkoutSession($input: StartWorkoutSessionInput!) {
    startWorkoutSession(input: $input) {
      id
      startedAt
    }
  }
`);
