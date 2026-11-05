import { graphql } from '@/lib/graphql/__generated__';

export const COIN_TRANSACTIONS_PAGE_SIZE = 12;

export const CoinTransactionListItem_CoinTransaction = graphql(`
  fragment CoinTransactionListItem_CoinTransaction on CoinTransaction {
    id
    amount
    type
    createdAt
    paymentId
    note
    purchase {
      itemType
      cat {
        id
        name
      }
      accessory {
        id
        name
      }
    }
    expedition {
      id
      location {
        id
        name
      }
    }
  }
`);

export const GetMyCoinTransactionsQuery = graphql(`
  query MyCoinTransactions($page: Int!, $limit: Int!) {
    myCoinTransactions(page: $page, limit: $limit) {
      items {
        ...CoinTransactionListItem_CoinTransaction
      }
      pagination {
        ...Pagination
      }
    }
  }
`);
