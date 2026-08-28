import { graphql } from '@/lib/graphql/__generated__';

export const EndWorkoutSessionEarlyMutation = graphql(`
  mutation EndWorkoutSessionEarly($input: EndWorkoutSessionInput!) {
    endWorkoutSession(input: $input) {
      id
      endedAt
      xpAwarded
    }
  }
`);
