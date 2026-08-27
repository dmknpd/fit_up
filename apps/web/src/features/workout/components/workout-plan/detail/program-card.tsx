'use client';

import { RepeatIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { ExerciseCard, type ExerciseCardProps } from './exercise-card';

export type ProgramExercise = ExerciseCardProps & { id: string };

export type ProgramExerciseRowProps = Omit<ProgramExercise, 'id'>;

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
          <ProgramRow
            key={planExercise.id}
            index={index}
            planExercise={planExercise}
          />
        ))}
      </ol>
    </div>
  );
}

export function ProgramRow({
  index,
  planExercise,
}: {
  index?: number;
  planExercise: ProgramExerciseRowProps;
}) {
  return (
    <li className="flex items-center gap-8 py-5">
      {index != null && (
        <Badge
          variant="secondary"
          className="size-12 shrink-0 justify-center rounded-full p-0 text-lg"
          aria-hidden
        >
          {index + 1}
        </Badge>
      )}
      <ExerciseCard {...planExercise} />
    </li>
  );
}
