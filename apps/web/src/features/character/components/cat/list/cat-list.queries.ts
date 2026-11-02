import { graphql } from '@/lib/graphql/__generated__';

export const CATS_PAGE_SIZE = 12;

export const CatListItem_Cat = graphql(`
  fragment CatListItem_Cat on Cat {
    id
    name
    imgPath
    price
    isOwned
    createdAt
    updatedAt
  }
`);

export const GetCatsQuery = graphql(`
  query Cats($page: Int, $limit: Int) {
    cats(page: $page, limit: $limit) {
      items {
        ...CatListItem_Cat
      }
      pagination {
        ...Pagination
      }
    }
  }
`);
