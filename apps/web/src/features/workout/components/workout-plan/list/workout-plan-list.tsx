'use client';

import { startTransition, useState } from 'react';
import { useSuspenseQuery } from '@apollo/client/react';

import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { Pagination } from '@/components/molecules/Pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { WorkoutPlanListItem } from './workout-plan-list-item';
import {
  GetWorkoutPlansQuery,
  WORKOUT_PLANS_PAGE_SIZE,
} from './workout-plan-list.queries';

export const WorkoutPlanList = () => {
  const [page, setPage] = useState(1);
  const { data } = useSuspenseQuery(GetWorkoutPlansQuery, {
    variables: { page, limit: WORKOUT_PLANS_PAGE_SIZE },
  });
  const { items, pagination } = data.workoutPlans;

  if (items.length === 0) {
    return <EmptyBanner title="No workout plans yet." />;
  }

  return (
    <div className="flex flex-col gap-4">
      <ul className="grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <WorkoutPlanListItem key={item.id} plan={item} />
        ))}
      </ul>

      <Pagination
        page={page}
        totalPages={pagination.totalPages}
        onPageChange={(nextPage) => {
          startTransition(() => setPage(nextPage));
        }}
      />
    </div>
  );
};

export function WorkoutPlanListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <ul className="grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <li key={i}>
          <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
            <Skeleton className="h-84 w-full rounded-none" />
            <div className="flex flex-col gap-1 px-4 pt-4">
              <Skeleton className="h-5 w-3/5" />
              <Skeleton className="h-4 w-4/5" />
            </div>
            <div className="flex flex-wrap gap-1.5 px-4 pb-4 pt-2">
              <Skeleton className="h-4 w-18 rounded-4xl" />
              <Skeleton className="h-4 w-18 rounded-4xl" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
