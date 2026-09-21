import { graphql } from '@/lib/graphql/__generated__';

export const ExerciseTypeForm_exerciseType = graphql(`
  fragment ExerciseTypeForm_exerciseType on ExerciseType {
    id
    name
    createdAt
    updatedAt
  }
`);

export const CreateExerciseTypeMutation = graphql(`
  mutation CreateExerciseType($input: CreateExerciseTypeInput!) {
    createExerciseType(input: $input) {
      ...ExerciseTypeForm_exerciseType
    }
  }
`);

export const UpdateExerciseTypeMutation = graphql(`
  mutation UpdateExerciseType($input: UpdateExerciseTypeInput!) {
    updateExerciseType(input: $input) {
      ...ExerciseTypeForm_exerciseType
    }
  }
`);
