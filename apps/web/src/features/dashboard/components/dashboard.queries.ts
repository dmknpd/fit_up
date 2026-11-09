import { graphql } from '@/lib/graphql/__generated__';

export const DASHBOARD_SESSIONS_LIMIT = 30;
export const DASHBOARD_RECENT_LIMIT = 4;

export const DashboardExpedition_Expedition = graphql(`
  fragment DashboardExpedition_Expedition on Expedition {
    id
    locationId
    startedAt
    readyAt
    reward
    location {
      id
      name
    }
  }
`);

export const DashboardQuery = graphql(`
  query Dashboard($sessionsLimit: Int!) {
    character {
      ...CharacterSummary_Character
    }
    activeExpedition {
      ...DashboardExpedition_Expedition
    }
    activeWorkoutSession {
      id
      startedAt
      workoutPlan {
        id
        title
      }
    }
    workoutSessions(page: 1, limit: $sessionsLimit) {
      items {
        ...WorkoutSessionHistoryItem_WorkoutSession
      }
      pagination {
        ...Pagination
      }
    }
    myBodyMetrics(filter: {}) {
      ...StatisticContent_BodyMetricData
    }
    myQuests {
      ...UserQuestListItem_UserQuest
    }
  }
`);
