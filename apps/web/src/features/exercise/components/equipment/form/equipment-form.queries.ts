import { graphql } from '@/lib/graphql/__generated__';

export const EquipmentForm_equipment = graphql(`
  fragment EquipmentForm_equipment on Equipment {
    id
    name
    createdAt
    updatedAt
  }
`);

export const CreateEquipmentMutation = graphql(`
  mutation CreateEquipment($input: CreateEquipmentInput!) {
    createEquipment(input: $input) {
      ...EquipmentForm_equipment
    }
  }
`);

export const UpdateEquipmentMutation = graphql(`
  mutation UpdateEquipment($input: UpdateEquipmentInput!) {
    updateEquipment(input: $input) {
      ...EquipmentForm_equipment
    }
  }
`);
