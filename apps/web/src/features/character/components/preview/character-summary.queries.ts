import { graphql } from '@/lib/graphql/__generated__';

export const CharacterSummary_Character = graphql(`
  fragment CharacterSummary_Character on Character {
    id
    cat {
      id
      name
      imgPath
    }
    accessory {
      id
      name
      imgPath
    }
    xpProgress {
      currentXp
      level
      nextLevelXp
    }
  }
`);

export const GetCharacterQuery = graphql(`
  query Character {
    character {
      ...CharacterSummary_Character
    }
  }
`);
