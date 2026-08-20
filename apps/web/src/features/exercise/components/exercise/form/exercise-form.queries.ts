import { graphql } from '@/lib/graphql/__generated__';

export const ExerciseForm_Exercise = graphql(`
  fragment ExerciseForm_Exercise on Exercise {
    id
    slug
    name
    description
    imagePath
    videoUrl
    type {
      id
    }
    equipment {
      id
    }
    muscleGroups {
      id
    }
  }
`);

export const CreateExerciseMutation = graphql(`
  mutation CreateExercise($input: CreateExerciseInput!) {
    createExercise(input: $input) {
      ...ExerciseForm_Exercise
    }
  }
`);

export const UpdateExerciseMutation = graphql(`
  mutation UpdateExercise($input: UpdateExerciseInput!) {
    updateExercise(input: $input) {
      ...ExerciseForm_Exercise
    }
  }
`);
