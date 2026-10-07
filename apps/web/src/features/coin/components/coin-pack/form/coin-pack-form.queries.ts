import { graphql } from '@/lib/graphql/__generated__';

export const CoinPackForm_CoinPack = graphql(`
  fragment CoinPackForm_CoinPack on CoinPack {
    id
    name
    imgPath
    coins
    price
    currency
    createdAt
    updatedAt
  }
`);

export const CreateCoinPackMutation = graphql(`
  mutation CreateCoinPack($input: CreateCoinPackInput!) {
    createCoinPack(input: $input) {
      ...CoinPackForm_CoinPack
    }
  }
`);

export const UpdateCoinPackMutation = graphql(`
  mutation UpdateCoinPack($input: UpdateCoinPackInput!) {
    updateCoinPack(input: $input) {
      ...CoinPackForm_CoinPack
    }
  }
`);
