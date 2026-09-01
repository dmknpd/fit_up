'use client';

import { CheckIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

export interface WorkoutSessionExerciseListItem {
  id: string;
  targetSets: number;
  exercise: {
    id: string;
    name: string;
  };
}

export interface WorkoutSessionExerciseListItemProps {
  exercise: WorkoutSessionExerciseListItem;
  index: number;
  doneCount: number;
  isCurrent: boolean;
}

export function WorkoutSessionExerciseListItem({
  exercise,
  index,
  doneCount,
  isCurrent,
}: WorkoutSessionExerciseListItemProps) {
  const done = doneCount >= exercise.targetSets;

  return (
    <li
      className={cn(
        'flex items-center gap-3 pr-3',
        isCurrent && 'bg-muted rounded-full',
      )}
    >
      <span
        className={cn(
          'flex size-12 shrink-0 items-center justify-center rounded-full font-semibold text-lg',
          done
            ? 'bg-primary text-primary-foreground'
            : isCurrent
              ? 'bg-muted ring-2 ring-primary text-foreground'
              : 'bg-muted text-muted-foreground',
        )}
      >
        {done ? <CheckIcon className="size-8" aria-hidden /> : index + 1}
      </span>
      <span
        className={cn(
          'min-w-0 flex-1 truncate capitalize font-semibold text-lg',
          done && 'text-muted-foreground line-through',
        )}
      >
        {exercise.exercise.name}
      </span>
      <span className="text-muted-foreground text-lg">
        {doneCount}/{exercise.targetSets}
      </span>
    </li>
  );
}
