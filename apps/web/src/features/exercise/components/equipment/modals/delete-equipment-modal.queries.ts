import { graphql } from '@/lib/graphql/__generated__/gql';

export const DeleteEquipmentMutation = graphql(`
  mutation DeleteEquipment($id: String!) {
    deleteEquipment(id: $id) {
      id
    }
  }
`);
