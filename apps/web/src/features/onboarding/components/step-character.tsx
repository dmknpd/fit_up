'use client';

import { useQuery } from '@apollo/client/react';
import { useFormContext } from 'react-hook-form';

import { Skeleton } from '@/components/ui/skeleton';
import { CharacterPicker } from '@/features/character/components/form/character-picker';
import type { OnboardingFormValues } from '@/lib/schemas/user/onboarding';
import { CharacterOptionsQuery } from './step-character.queries';

export function StepCharacter() {
  const { watch, setValue } = useFormContext<OnboardingFormValues>();

  const { data, loading } = useQuery(CharacterOptionsQuery);

  const catId = watch('character.catId');
  const accessoryId = watch('character.accessoryId');

  const cats = data?.catOptions ?? [];
  const accessories = data?.accessoryOptions ?? [];

  if (loading) {
    return <StepCharacterSkeleton />;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Choose your character</h2>
        <p className="text-muted-foreground text-base">
          Pick a cat and an optional accessory.
        </p>
      </div>

      <CharacterPicker
        cats={cats}
        accessories={accessories}
        catId={catId}
        accessoryId={accessoryId}
        onCatIdChange={(id) =>
          setValue('character.catId', id ?? '', {
            shouldValidate: true,
            shouldDirty: true,
          })
        }
        onAccessoryIdChange={(id) =>
          setValue('character.accessoryId', id, {
            shouldValidate: true,
            shouldDirty: true,
          })
        }
      />
    </div>
  );
}

export function StepCharacterSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-2">
        <Skeleton className="h-7 w-56" />
        <Skeleton className="h-5 w-72" />
      </div>

      <Skeleton className="mx-auto aspect-square w-full max-w-sm rounded-xl" />

      <Skeleton className="h-28 w-full rounded-xl" />
      <Skeleton className="h-28 w-full rounded-xl" />
    </div>
  );
}
