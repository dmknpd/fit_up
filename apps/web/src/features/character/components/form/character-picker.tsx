'use client';

import { useEffect } from 'react';

import { CharacterPreview } from '../preview/character-preview';
import {
  CharacterOptionPicker,
  type CharacterOption,
} from './character-option-picker';

export interface CharacterPickerProps {
  cats: CharacterOption[];
  accessories: CharacterOption[];
  catId: string | null;
  accessoryId: string | null;
  onCatIdChange: (id: string | null) => void;
  onAccessoryIdChange: (id: string | null) => void;
}

export function CharacterPicker({
  cats,
  accessories,
  catId,
  accessoryId,
  onCatIdChange,
  onAccessoryIdChange,
}: CharacterPickerProps) {
  const selectedCatId = catId === '' ? null : catId;
  const selectedCat = cats.find((cat) => cat.id === selectedCatId) ?? null;
  const selectedAccessory =
    accessories.find((accessory) => accessory.id === accessoryId) ?? null;

  useEffect(() => {
    if (catId !== '' || !cats[0]) return;
    onCatIdChange(cats[0].id);
  }, [cats, catId, onCatIdChange]);

  return (
    <>
      <div className="mx-auto w-full max-w-sm">
        <CharacterPreview cat={selectedCat} accessory={selectedAccessory} />
      </div>

      <div className="space-y-4">
        <CharacterOptionPicker
          title="1. Choose a cat"
          options={cats}
          value={selectedCatId}
          onChange={onCatIdChange}
          emptyTitle="No cats available yet"
        />

        <CharacterOptionPicker
          title="2. Choose an accessory (optional)"
          options={accessories}
          value={accessoryId}
          allowNone
          noneLabel="No accessory"
          onChange={onAccessoryIdChange}
          emptyTitle="No accessories available yet"
        />
      </div>
    </>
  );
}
