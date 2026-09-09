'use client';

import { useSuspenseQuery } from '@apollo/client/react';

import { Skeleton } from '@/components/ui/skeleton';
import { GetWorkoutPlanQuery } from './workout-plan-form.queries';
import { WorkoutPlanForm } from './workout-plan-form';

export function UpdateWorkoutPlanForm({ slug }: { slug: string }) {
  const { data } = useSuspenseQuery(GetWorkoutPlanQuery, {
    variables: { slug },
  });

  return <WorkoutPlanForm plan={data.workoutPlan} />;
}

export function UpdateWorkoutPlanFormSkeleton() {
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
        <Skeleton className="h-32" />
      </div>
      <div className="space-y-5">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-38" />
      </div>
      <div className="flex gap-2 mt-8">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
    </div>
  );
}
