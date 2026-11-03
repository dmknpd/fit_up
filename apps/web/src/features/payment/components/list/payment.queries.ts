import { graphql } from '@/lib/graphql/__generated__';

export const PAYMENTS_PAGE_SIZE = 12;

export const PaymentListItem_Payment = graphql(`
  fragment PaymentListItem_Payment on Payment {
    id
    status
    createdAt
    paidAt
    coinPack {
      id
      name
      coins
      price
      currency
    }
  }
`);

export const GetMyPaymentsQuery = graphql(`
  query MyPayments($page: Int!, $limit: Int!) {
    myPayments(page: $page, limit: $limit) {
      items {
        ...PaymentListItem_Payment
      }
      pagination {
        ...Pagination
      }
    }
  }
`);
