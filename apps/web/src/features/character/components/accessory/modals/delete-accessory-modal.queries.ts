import { graphql } from '@/lib/graphql/__generated__';

export const DeleteAccessoryMutation = graphql(`
  mutation DeleteAccessory($id: String!) {
    deleteAccessory(id: $id) {
      id
    }
  }
`);
