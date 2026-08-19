import { graphql } from '@/lib/graphql/__generated__/gql';

export const DeleteExerciseMutation = graphql(`
  mutation DeleteExercise($id: String!) {
    deleteExercise(id: $id) {
      id
    }
  }
`);
