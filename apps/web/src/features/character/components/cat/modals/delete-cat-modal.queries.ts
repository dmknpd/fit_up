import { graphql } from '@/lib/graphql/__generated__';

export const DeleteCatMutation = graphql(`
  mutation DeleteCat($id: String!) {
    deleteCat(id: $id) {
      id
    }
  }
`);
