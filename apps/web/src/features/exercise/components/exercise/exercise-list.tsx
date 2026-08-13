'use client';

import { startTransition, useState } from 'react';
import { useSuspenseQuery } from '@apollo/client/react';

import { ExercisesDocument } from '@/lib/graphql/__generated__/graphql';
import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { Pagination } from '@/components/molecules/Pagination';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ExerciseListItem,
  type ExerciseListItemData,
} from './exercise-list-item';
import { DeleteExerciseModal } from './delete-exercise-modal';

const PAGE_SIZE = 10;

export const ExerciseList = () => {
  const [page, setPage] = useState(1);
  const { data } = useSuspenseQuery(ExercisesDocument, {
    variables: { page, limit: PAGE_SIZE },
  });
  const [deleteItem, setDeleteItem] = useState<ExerciseListItemData | null>(
    null,
  );

  const { items, pagination } = data.exercises;

  return (
    <div className="flex flex-col gap-4">
      {items.length === 0 ? (
        <EmptyBanner title="No exercises yet." />
      ) : (
        <ul className="grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <ExerciseListItem
              key={item.id}
              item={item}
              onDelete={setDeleteItem}
            />
          ))}
        </ul>
      )}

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
          item={deleteItem}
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
            <Skeleton className="aspect-16/10 w-full rounded-none" />
            <div className="flex flex-col gap-2 p-3">
              <Skeleton className="h-5 w-3/5" />
              <Skeleton className="h-4 w-full" />
              <div className="flex gap-1.5 pt-1">
                <Skeleton className="h-4 w-18 rounded-4xl" />
                <Skeleton className="h-4 w-18 rounded-4xl" />
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
