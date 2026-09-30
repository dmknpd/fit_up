import { graphql } from '@/lib/graphql/__generated__';

export const CharacterOptionsQuery = graphql(`
  query CharacterOptions {
    catOptions {
      id
      name
      imgPath
    }
    accessoryOptions {
      id
      name
      imgPath
    }
  }
`);
