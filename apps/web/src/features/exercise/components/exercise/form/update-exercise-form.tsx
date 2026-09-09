'use client';

import { useSuspenseQuery } from '@apollo/client/react';

import { Skeleton } from '@/components/ui/skeleton';
import { GetExerciseQuery } from '../detail/exercise-detail.queries';
import { ExerciseForm } from './exercise-form';

export function UpdateExerciseForm({ slug }: { slug: string }) {
  const { data } = useSuspenseQuery(GetExerciseQuery, {
    variables: { slug },
  });

  return <ExerciseForm exercise={data.exercise} />;
}

export function UpdateExerciseFormSkeleton() {
  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <Skeleton className="h-4" />
        <Skeleton className="h-8" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4" />
        <Skeleton className="h-16" />
      </div>

      <div className="space-y-3">
        <Skeleton className="h-4" />
        <Skeleton className="h-8" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4" />
        <Skeleton className="h-8" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4" />
        <Skeleton className="h-8" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4" />
        <Skeleton className="h-32" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4" />
        <Skeleton className="h-8" />
      </div>

      <div className="flex gap-2">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
    </div>
  );
}
