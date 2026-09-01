'use client';

import Image from 'next/image';
import { DumbbellIcon, RepeatIcon, TimerIcon } from 'lucide-react';

import { NavLink } from '@/components/atoms/NavLink';
import { ROUTES } from '@/lib/routes';
import { getExerciseImageUrl } from '@/lib/supabase/storage';
import { formatSeconds } from '@/lib/utils/workout';

export interface ExerciseCardExercise {
  slug: string;
  name: string;
  imagePath?: string | null;
}

export interface ExerciseCardProps {
  targetSets: number;
  targetReps?: number | null;
  targetDurationSeconds?: number | null;
  restSeconds?: number | null;
  exercise: ExerciseCardExercise;
}

export function ExerciseCard({
  targetSets,
  targetReps,
  targetDurationSeconds,
  restSeconds,
  exercise,
}: ExerciseCardProps) {
  const duration = formatSeconds(targetDurationSeconds);
  const rest = formatSeconds(restSeconds);
  const iconUrl = getExerciseImageUrl(exercise.imagePath);

  const specs = [
    `${targetSets} sets`,
    targetReps != null ? `${targetReps} reps` : null,
    duration ? `${duration} per set` : null,
  ]
    .filter(Boolean)
    .join(' x ');

  return (
    <div className="flex min-w-0 flex-1 items-center gap-8 p-2">
      <div className="relative size-24 sm:size-42 shrink-0 overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10">
        {iconUrl ? (
          <Image
            src={iconUrl}
            alt={`${exercise.name} image`}
            fill
            sizes="(min-width: 640px) 168px, 96px"
            loading="eager"
            className="object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <DumbbellIcon className="size-8" aria-hidden />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <NavLink
          href={ROUTES.EXERCISE(exercise.slug)}
          className="line-clamp-2 w-fit text-lg font-medium capitalize"
        >
          {exercise.name}
        </NavLink>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-base text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <RepeatIcon className="size-4" aria-hidden />
            {specs}
          </span>
          {rest && (
            <span className="inline-flex items-center gap-1.5">
              <TimerIcon className="size-4" aria-hidden />
              {rest} rest
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
