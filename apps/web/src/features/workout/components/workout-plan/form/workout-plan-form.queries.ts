import { graphql } from '@/lib/graphql/__generated__';

export const WorkoutPlanForm_WorkoutPlan = graphql(`
  fragment WorkoutPlanForm_WorkoutPlan on WorkoutPlan {
    id
    title
    slug
    description
    imagePath
    xpReward
    exercises {
      id
      exercise {
        id
        name
      }
      targetSets
      targetReps
      targetDurationSeconds
      restSeconds
      orderIndex
    }
  }
`);

export const CreateWorkoutPlanMutation = graphql(`
  mutation CreateWorkoutPlan($input: CreateWorkoutPlanInput!) {
    createWorkoutPlan(input: $input) {
      ...WorkoutPlanForm_WorkoutPlan
    }
  }
`);

export const UpdateWorkoutPlanMutation = graphql(`
  mutation UpdateWorkoutPlan($input: UpdateWorkoutPlanInput!) {
    updateWorkoutPlan(input: $input) {
      ...WorkoutPlanForm_WorkoutPlan
    }
  }
`);

export const GetWorkoutPlanQuery = graphql(`
  query WorkoutPlan($slug: String!) {
    workoutPlan(slug: $slug) {
      ...WorkoutPlanForm_WorkoutPlan
    }
  }
`);
