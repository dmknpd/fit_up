import { graphql } from '@/lib/graphql/__generated__';

export const ACCESSORIES_PAGE_SIZE = 12;

export const AccessoryListItem_Accessory = graphql(`
  fragment AccessoryListItem_Accessory on Accessory {
    id
    name
    imgPath
    price
    isOwned
    createdAt
    updatedAt
  }
`);

export const GetAccessoriesQuery = graphql(`
  query Accessories($page: Int, $limit: Int) {
    accessories(page: $page, limit: $limit) {
      items {
        ...AccessoryListItem_Accessory
      }
      pagination {
        ...Pagination
      }
    }
  }
`);
