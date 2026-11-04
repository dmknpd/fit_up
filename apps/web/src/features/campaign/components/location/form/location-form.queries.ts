import { graphql } from '@/lib/graphql/__generated__';

export const LocationForm_Location = graphql(`
  fragment LocationForm_Location on Location {
    id
    name
    description
    positionX
    positionY
    positionZ
    baseDuration
    baseReward
    requiredLevel
    createdAt
    updatedAt
  }
`);

export const CreateLocationMutation = graphql(`
  mutation CreateLocation($input: CreateLocationInput!) {
    createLocation(input: $input) {
      ...LocationForm_Location
    }
  }
`);

export const UpdateLocationMutation = graphql(`
  mutation UpdateLocation($input: UpdateLocationInput!) {
    updateLocation(input: $input) {
      ...LocationForm_Location
    }
  }
`);
