'use client';

import { useSuspenseQuery } from '@apollo/client/react';

import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { GetCharacterQuery } from './character-summary.queries';
import { CharacterPreview } from './character-preview';
import { LevelXpProgress } from './level-xp-progress';

export function CharacterSummary() {
  const { data } = useSuspenseQuery(GetCharacterQuery);
  const character = data.character;

  if (!character) {
    return (
      <EmptyBanner
        title="No character yet"
        description="Create your character first"
      />
    );
  }

  const { currentXp, level, nextLevelXp } = character.xpProgress;

  return (
    <Card className="mx-auto w-full p-4">
      <CardContent>
        <div className="mx-auto w-full max-w-sm">
          <CharacterPreview
            cat={character.cat}
            accessory={character.accessory}
          />
        </div>
        <div className="mt-(--card-spacing) text-center">
          <CardTitle className="capitalize">{character.cat.name}</CardTitle>
        </div>

        <div className="mt-(--card-spacing)">
          <LevelXpProgress
            level={level}
            nextLevelXp={nextLevelXp}
            currentXp={currentXp}
          />
        </div>
      </CardContent>
    </Card>
  );
}

export function CharacterSummarySkeleton() {
  return (
    <Card className="mx-auto w-full p-4">
      <CardContent>
        <Skeleton className="aspect-square w-full rounded-xl max-w-sm mx-auto" />
        <div className="mt-(--card-spacing) flex flex-col items-center gap-1.5">
          <Skeleton className="h-5 w-1/3" />
        </div>
        <Skeleton className="mt-(--card-spacing) h-9 w-full" />
      </CardContent>
    </Card>
  );
}
