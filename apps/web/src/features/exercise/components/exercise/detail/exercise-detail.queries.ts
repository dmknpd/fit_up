import { graphql } from '@/lib/graphql/__generated__';

export const ExerciseDetail_Exercise = graphql(`
  fragment ExerciseDetail_Exercise on Exercise {
    id
    slug
    name
    description
    imagePath
    videoUrl
    type {
      id
      name
    }
    equipment {
      id
      name
    }
    muscleGroups {
      id
      name
    }
    createdAt
    updatedAt
  }
`);

export const GetExerciseQuery = graphql(`
  query Exercise($slug: String!) {
    exercise(slug: $slug) {
      ...ExerciseDetail_Exercise
    }
  }
`);
