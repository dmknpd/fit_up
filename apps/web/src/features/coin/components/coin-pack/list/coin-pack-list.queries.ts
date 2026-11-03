import { graphql } from '@/lib/graphql/__generated__';

export const COIN_PACKS_PAGE_SIZE = 12;

export const CoinPackListItem_CoinPack = graphql(`
  fragment CoinPackListItem_CoinPack on CoinPack {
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

export const GetCoinPacksQuery = graphql(`
  query CoinPacks($page: Int, $limit: Int) {
    coinPacks(page: $page, limit: $limit) {
      items {
        ...CoinPackListItem_CoinPack
      }
      pagination {
        ...Pagination
      }
    }
  }
`);
