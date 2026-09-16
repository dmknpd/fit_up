'use client';

import { useSuspenseQuery } from '@apollo/client/react';

import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { WorkoutSessionXpProgress } from '@/features/workout/components/workout-session/tracking/xp-progress/workout-session-xp-progress';
import { GetCharacterQuery } from './character-summary.queries';
import { CharacterPreview } from './character-preview';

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
          <WorkoutSessionXpProgress
            label={`Level ${level}`}
            totalXp={nextLevelXp ?? currentXp}
            currentXp={currentXp}
          />
        </div>
      </CardContent>
    </Card>
  );
}

export function CharacterSummarySkeleton() {
  return (
    <Card className="mx-auto w-full max-w-sm">
      <CardContent>
        <Skeleton className="aspect-square w-full rounded-xl" />
        <div className="mt-(--card-spacing) flex flex-col items-center gap-1.5">
          <Skeleton className="h-5 w-1/3" />
        </div>
        <Skeleton className="mt-(--card-spacing) h-9 w-full" />
      </CardContent>
    </Card>
  );
}
