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

export const GetCharacterQuery = graphql(`
  query Character {
    character {
      ...CharacterPreview_Character
    }
  }
`);

export const CharacterBuilderQuery = graphql(`
  query CharacterBuilder {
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
    character {
      ...CharacterPreview_Character
    }
  }
`);

export const CreateCharacterMutation = graphql(`
  mutation CreateCharacter($input: CreateCharacterInput!) {
    createCharacter(input: $input) {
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
