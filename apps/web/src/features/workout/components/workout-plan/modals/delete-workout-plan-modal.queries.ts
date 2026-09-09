import { graphql } from '@/lib/graphql/__generated__';

export const DeleteWorkoutPlanMutation = graphql(`
  mutation DeleteWorkoutPlan($id: String!) {
    deleteWorkoutPlan(id: $id) {
      id
    }
  }
`);
