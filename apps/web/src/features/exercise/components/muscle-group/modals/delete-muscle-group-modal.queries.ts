import { graphql } from '@/lib/graphql/__generated__';

export const DeleteMuscleGroupMutation = graphql(`
  mutation DeleteMuscleGroup($id: String!) {
    deleteMuscleGroup(id: $id) {
      id
    }
  }
`);
