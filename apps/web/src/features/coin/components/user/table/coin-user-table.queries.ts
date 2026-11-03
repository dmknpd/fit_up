import { graphql } from '@/lib/graphql/__generated__';

export const COIN_USERS_PAGE_SIZE = 20;

export const CoinUserTable_Profile = graphql(`
  fragment CoinUserTable_Profile on Profile {
    id
    username
    balance
  }
`);

export const GetCoinUsersQuery = graphql(`
  query CoinUsers($page: Int!, $limit: Int!) {
    users(page: $page, limit: $limit) {
      items {
        ...CoinUserTable_Profile
      }
      pagination {
        ...Pagination
      }
    }
  }
`);
