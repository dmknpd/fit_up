import { graphql } from '@/lib/graphql/__generated__';

export const ExerciseListItem_Exercise = graphql(`
  fragment ExerciseListItem_Exercise on Exercise {
    id
    slug
    name
    imagePath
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
  }
`);
