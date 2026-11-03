'use client';

import { useSuspenseQuery } from '@apollo/client/react';

import { CharacterBuilderQuery } from './character-form.queries';
import { CharacterForm } from './character-form';

export function UpdateCharacterForm() {
  const { data } = useSuspenseQuery(CharacterBuilderQuery);

  return (
    <CharacterForm
      character={data.character}
      cats={data.characterOptions.cats}
      accessories={data.characterOptions.accessories}
    />
  );
}
