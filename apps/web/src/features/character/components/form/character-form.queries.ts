import { graphql } from '@/lib/graphql/__generated__';

export const CharacterPreview_Character = graphql(`
  fragment CharacterPreview_Character on Character {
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
  }
`);

export const CharacterBuilderQuery = graphql(`
  query CharacterBuilder {
    characterOptions {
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
    character {
      ...CharacterPreview_Character
    }
  }
`);

export const UpdateCharacterMutation = graphql(`
  mutation UpdateCharacter($input: UpdateCharacterInput!) {
    updateCharacter(input: $input) {
      ...CharacterPreview_Character
    }
  }
`);
