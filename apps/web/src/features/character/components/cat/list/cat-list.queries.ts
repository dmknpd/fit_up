import { graphql } from '@/lib/graphql/__generated__';

export const CatListItem_Cat = graphql(`
  fragment CatListItem_Cat on Cat {
    id
    name
    imgPath
    createdAt
    updatedAt
  }
`);

export const GetCatsQuery = graphql(`
  query Cats {
    cats {
      ...CatListItem_Cat
    }
  }
`);
