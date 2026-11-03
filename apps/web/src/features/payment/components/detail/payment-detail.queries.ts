import { graphql } from '@/lib/graphql/__generated__';

export const PaymentDetail_Payment = graphql(`
  fragment PaymentDetail_Payment on Payment {
    status
    createdAt
    paidAt
    updatedAt
    coinPack {
      id
      name
      coins
      price
      currency
    }
  }
`);

export const GetPaymentDetailQuery = graphql(`
  query PaymentDetail($id: ID!) {
    myPayment(id: $id) {
      ...PaymentDetail_Payment
    }
  }
`);
