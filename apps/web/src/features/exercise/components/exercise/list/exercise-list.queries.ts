import { graphql } from '@/lib/graphql/__generated__';

export const ExerciseListItem_Exercise = graphql(`
  fragment ExerciseListItem_Exercise on Exercise {
    id
    slug
    name
    iconPath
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

export const GetExercisesQuery = graphql(`
  query Exercises($page: Int, $limit: Int) {
    exercises(page: $page, limit: $limit) {
      items {
        ...ExerciseListItem_Exercise
      }
      pagination {
        page
        limit
        totalCount
        totalPages
      }
    }
  }
`);
