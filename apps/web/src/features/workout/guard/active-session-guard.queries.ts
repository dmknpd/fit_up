import { graphql } from '@/lib/graphql/__generated__';

export const ActiveWorkoutSessionGuardQuery = graphql(`
  query ActiveWorkoutSessionGuard {
    activeWorkoutSession {
      id
    }
  }
`);
