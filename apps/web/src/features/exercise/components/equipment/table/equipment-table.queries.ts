import { graphql } from '@/lib/graphql/__generated__';

export const EquipmentTable_Equipment = graphql(`
  fragment EquipmentTable_Equipment on Equipment {
    id
    name
    createdAt
    updatedAt
  }
`);

export const GetEquipmentsQuery = graphql(`
  query Equipments {
    equipments {
      ...EquipmentTable_Equipment
    }
  }
`);
