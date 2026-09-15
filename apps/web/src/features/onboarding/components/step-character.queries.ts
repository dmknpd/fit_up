import { graphql } from '@/lib/graphql/__generated__';

export const CharacterOptionsQuery = graphql(`
  query CharacterOptions {
    cats {
      id
      name
      imgPath
    }
    accessories {
      id
      name
      imgPath
    }
  }
`);
