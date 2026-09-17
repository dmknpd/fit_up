import { graphql } from '@/lib/graphql/__generated__';

export const AccessoryListItem_Accessory = graphql(`
  fragment AccessoryListItem_Accessory on Accessory {
    id
    name
    imgPath
    createdAt
    updatedAt
  }
`);

export const GetAccessoriesQuery = graphql(`
  query Accessories {
    accessories {
      ...AccessoryListItem_Accessory
    }
  }
`);
