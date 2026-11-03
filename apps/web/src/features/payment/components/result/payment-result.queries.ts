import { graphql } from '@/lib/graphql/__generated__';

export const GetPaymentResultQuery = graphql(`
  query PaymentResult($id: ID!) {
    myPayment(id: $id) {
      id
      status
      paidAt
      coinPack {
        id
        name
        coins
      }
    }
  }
`);
