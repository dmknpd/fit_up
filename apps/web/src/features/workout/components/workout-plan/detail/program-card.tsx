'use client';

import Image from 'next/image';
import { DumbbellIcon, RepeatIcon, TimerIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { NavLink } from '@/components/atoms/NavLink';
import { getExerciseImageUrl } from '@/lib/supabase/storage';
import { ROUTES } from '@/lib/routes';
import { formatSeconds } from '@/lib/utils/workout';

type ProgramExercise = {
  id: string;
  targetSets: number;
  targetReps?: number | null;
  targetDurationSeconds?: number | null;
  restSeconds?: number | null;
  exercise: { slug: string; name: string; imagePath?: string | null };
};

export function ProgramCard({ exercises }: { exercises: ProgramExercise[] }) {
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <RepeatIcon className="size-4" />
        </span>
        <p className="text-muted-foreground text-xl">Program</p>
        <Badge variant="secondary" className="ml-auto">
          {exercises.length} {exercises.length === 1 ? 'exercise' : 'exercises'}
        </Badge>
      </div>
      <ol className="mt-2 flex flex-col divide-y divide-border">
        {exercises.map((planExercise, index) => (
          <ExerciseRow
            key={planExercise.id}
            index={index}
            planExercise={planExercise}
          />
        ))}
      </ol>
    </div>
  );
}

function ExerciseRow({
  index,
  planExercise,
}: {
  index: number;
  planExercise: Omit<ProgramExercise, 'id'>;
}) {
  const duration = formatSeconds(planExercise.targetDurationSeconds);
  const rest = formatSeconds(planExercise.restSeconds);
  const iconUrl = getExerciseImageUrl(planExercise.exercise.imagePath);

  const specs = [
    `${planExercise.targetSets} sets`,
    planExercise.targetReps != null ? `${planExercise.targetReps} reps` : null,
    duration ? `${duration} per set` : null,
  ]
    .filter(Boolean)
    .join(' x ');

  return (
    <li className="flex items-center gap-8 py-5">
      <Badge
        variant="secondary"
        className="size-12 shrink-0 justify-center rounded-full p-0 text-lg"
        aria-hidden
      >
        {index + 1}
      </Badge>
      <div className="relative size-42 shrink-0 overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10">
        {iconUrl ? (
          <Image
            src={iconUrl}
            alt={`${planExercise.exercise.name} image`}
            fill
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
          href={ROUTES.EXERCISE(planExercise.exercise.slug)}
          className="line-clamp-2 text-lg font-medium capitalize w-fit"
        >
          {planExercise.exercise.name}
        </NavLink>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-base text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <RepeatIcon className="size-4" />
            {specs}
          </span>
          {rest && (
            <span className="inline-flex items-center gap-1.5">
              <TimerIcon className="size-4" />
              {rest} rest
            </span>
          )}
        </p>
      </div>
    </li>
  );
}
