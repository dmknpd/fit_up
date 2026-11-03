import { graphql } from '@/lib/graphql/__generated__';

export const AdjustUserCoinsMutation = graphql(`
  mutation AdjustUserCoins($input: AdjustUserCoinsInput!) {
    adjustUserCoins(input: $input) {
      id
      amount
      note
    }
  }
`);
