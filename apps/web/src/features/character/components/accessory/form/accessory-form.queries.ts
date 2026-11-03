import { graphql } from '@/lib/graphql/__generated__';

export const AccessoryForm_Accessory = graphql(`
  fragment AccessoryForm_Accessory on Accessory {
    id
    name
    imgPath
    price
    createdAt
    updatedAt
  }
`);

export const CreateAccessoryMutation = graphql(`
  mutation CreateAccessory($input: CreateAccessoryInput!) {
    createAccessory(input: $input) {
      ...AccessoryForm_Accessory
    }
  }
`);

export const UpdateAccessoryMutation = graphql(`
  mutation UpdateAccessory($input: UpdateAccessoryInput!) {
    updateAccessory(input: $input) {
      ...AccessoryForm_Accessory
    }
  }
`);
