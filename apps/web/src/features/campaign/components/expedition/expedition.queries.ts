import { graphql } from '@/lib/graphql/__generated__';

export const ExpeditionModel_Expedition = graphql(`
  fragment ExpeditionModel_Expedition on Expedition {
    id
    locationId
    startedAt
    readyAt
    reward
  }
`);

export const ActiveExpeditionQuery = graphql(`
  query ActiveExpedition {
    activeExpedition {
      ...ExpeditionModel_Expedition
    }
  }
`);

export const ExpeditionEstimateQuery = graphql(`
  query ExpeditionEstimate($locationId: ID!) {
    expeditionEstimate(locationId: $locationId) {
      duration
      reward
      playerLevel
      requiredLevel
    }
  }
`);
