import { graphql } from '@/lib/graphql/__generated__';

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
