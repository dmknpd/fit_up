import { graphql } from '@/lib/graphql/__generated__';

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
