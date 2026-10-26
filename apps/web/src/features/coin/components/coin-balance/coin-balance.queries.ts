import { graphql } from '@/lib/graphql/__generated__';

export const GetCoinBalanceQuery = graphql(`
  query CoinBalance {
    me {
      id
      balance
    }
  }
`);
