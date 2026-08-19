import { graphql } from '@/lib/graphql/__generated__';

export const ExerciseTypeTable_ExerciseType = graphql(`
  fragment ExerciseTypeTable_ExerciseType on ExerciseType {
    id
    name
    createdAt
    updatedAt
  }
`);

export const GetExerciseTypesQuery = graphql(`
  query ExerciseTypes {
    exerciseTypes {
      ...ExerciseTypeTable_ExerciseType
    }
  }
`);
