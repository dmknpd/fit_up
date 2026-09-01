'use client';

import { startTransition, useState } from 'react';
import { useSuspenseQuery } from '@apollo/client/react';

import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { Pagination } from '@/components/molecules/Pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { WorkoutSessionHistoryListItem } from './workout-session-history-list-item';
import { GetWorkoutSessionsHistoryQuery } from './workout-session-history.queries';

const PAGE_SIZE = 12;

export const WorkoutSessionHistoryList = () => {
  const [page, setPage] = useState(1);
  const { data } = useSuspenseQuery(GetWorkoutSessionsHistoryQuery, {
    variables: { page, limit: PAGE_SIZE },
  });
  const { items, pagination } = data.workoutSessions;

  if (items.length === 0) {
    return <EmptyBanner title="No completed workouts yet." />;
  }

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex list-none flex-col gap-3">
        {items.map((item) => (
          <WorkoutSessionHistoryListItem key={item.id} session={item} />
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

export function WorkoutSessionHistoryListSkeleton({
  count = 6,
}: {
  count?: number;
}) {
  return (
    <ul className="flex list-none flex-col gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <li key={i}>
          <div className="flex items-center justify-between gap-4 rounded-xl px-4 py-3 ring-1 ring-foreground/10">
            <div className="flex flex-col gap-1">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
        </li>
      ))}
    </ul>
  );
}
