import { graphql } from '@/lib/graphql/__generated__';

export const LocationModel_Location = graphql(`
  fragment LocationModel_Location on Location {
    id
    name
    description
    positionX
    positionY
    positionZ
  }
`);

export const GetLocationsQuery = graphql(`
  query Locations {
    locations {
      ...LocationModel_Location
    }
  }
`);
