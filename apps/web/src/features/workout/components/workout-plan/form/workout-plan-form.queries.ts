import { graphql } from '@/lib/graphql/__generated__';

export const WorkoutPlanForm_WorkoutPlan = graphql(`
  fragment WorkoutPlanForm_WorkoutPlan on WorkoutPlan {
    id
    title
  }
`);

export const CreateWorkoutPlanMutation = graphql(`
  mutation CreateWorkoutPlan($input: CreateWorkoutPlanInput!) {
    createWorkoutPlan(input: $input) {
      ...WorkoutPlanForm_WorkoutPlan
    }
  }
`);
