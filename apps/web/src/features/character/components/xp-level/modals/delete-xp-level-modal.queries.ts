import { graphql } from '@/lib/graphql/__generated__';

export const DeleteLastXpLevelMutation = graphql(`
  mutation DeleteLastXpLevel {
    deleteLastXpLevel {
      level
      xpRequired
    }
  }
`);
