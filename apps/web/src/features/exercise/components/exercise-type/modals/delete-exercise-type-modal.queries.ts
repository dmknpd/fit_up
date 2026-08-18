import { graphql } from '@/lib/graphql/__generated__/gql';

export const DeleteExerciseTypeMutation = graphql(`
  mutation DeleteExerciseType($id: String!) {
    deleteExerciseType(id: $id) {
      id
    }
  }
`);
