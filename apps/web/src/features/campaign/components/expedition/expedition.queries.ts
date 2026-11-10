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

export const StartExpeditionMutation = graphql(`
  mutation StartExpedition($locationId: ID!) {
    startExpedition(locationId: $locationId) {
      ...ExpeditionModel_Expedition
    }
  }
`);

export const ClaimExpeditionMutation = graphql(`
  mutation ClaimExpedition($id: ID!) {
    claimExpedition(id: $id) {
      ...ExpeditionModel_Expedition
    }
  }
`);

export const CancelExpeditionMutation = graphql(`
  mutation CancelExpedition($id: ID!) {
    cancelExpedition(id: $id) {
      ...ExpeditionModel_Expedition
    }
  }
`);

export const ExpeditionEstimate_ExpeditionEstimate = graphql(`
  fragment ExpeditionEstimate_ExpeditionEstimate on ExpeditionEstimate {
    duration
    reward
    bonusPercent
    playerLevel
    requiredLevel
  }
`);

export const ExpeditionEstimateQuery = graphql(`
  query ExpeditionEstimate($locationId: ID!) {
    expeditionEstimate(locationId: $locationId) {
      ...ExpeditionEstimate_ExpeditionEstimate
    }
  }
`);
