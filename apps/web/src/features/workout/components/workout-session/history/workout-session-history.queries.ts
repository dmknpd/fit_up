import { graphql } from '@/lib/graphql/__generated__';

export const WORKOUT_SESSIONS_PAGE_SIZE = 12;

export const WorkoutSessionHistoryItem_WorkoutSession = graphql(`
  fragment WorkoutSessionHistoryItem_WorkoutSession on WorkoutSession {
    id
    startedAt
    endedAt
    xpAwarded
    workoutPlan {
      id
      title
      xpReward
    }
  }
`);

export const GetWorkoutSessionsHistoryQuery = graphql(`
  query WorkoutSessionsHistory($page: Int, $limit: Int) {
    workoutSessions(page: $page, limit: $limit) {
      items {
        ...WorkoutSessionHistoryItem_WorkoutSession
      }
      pagination {
        ...Pagination
      }
    }
  }
`);
