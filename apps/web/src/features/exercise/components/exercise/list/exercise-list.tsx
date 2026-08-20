'use client';

import { startTransition, useState } from 'react';
import { useSuspenseQuery } from '@apollo/client/react';

import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { Pagination } from '@/components/molecules/Pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { ExerciseListItem } from './exercise-list-item';
import { DeleteExerciseModal } from '../modals/delete-exercise-modal';
import type { ExerciseListItem_ExerciseFragment } from '@/lib/graphql/__generated__/graphql';
import { GetExercisesQuery } from './exercise-list.queries';

const PAGE_SIZE = 12;

export const ExerciseList = () => {
  const [page, setPage] = useState(1);
  const { data } = useSuspenseQuery(GetExercisesQuery, {
    variables: { page, limit: PAGE_SIZE },
  });
  const [deleteItem, setDeleteItem] =
    useState<ExerciseListItem_ExerciseFragment | null>(null);

  const { items, pagination } = data.exercises;

  if (items.length === 0) {
    return <EmptyBanner title="No exercises yet." />;
  }

  return (
    <div className="flex flex-col gap-4">
      <ul className="grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <ExerciseListItem
            key={item.id}
            exercise={item}
            onDelete={setDeleteItem}
          />
        ))}
      </ul>

      <Pagination
        page={page}
        totalPages={pagination.totalPages}
        onPageChange={(nextPage) => {
          startTransition(() => setPage(nextPage));
        }}
      />

      {deleteItem && (
        <DeleteExerciseModal
          open={!!deleteItem}
          onOpenChange={(open) => {
            if (!open) setDeleteItem(null);
          }}
          exercise={deleteItem}
        />
      )}
    </div>
  );
};

export function ExerciseListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <ul className="grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <li key={i}>
          <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
            <Skeleton className="h-84 w-full rounded-none" />
            <div className="flex flex-col gap-1 px-4 pt-4">
              <Skeleton className="h-5 w-3/5" />
              <Skeleton className="h-4 w-full" />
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
