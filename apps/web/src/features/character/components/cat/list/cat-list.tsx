'use client';

import { useSuspenseQuery } from '@apollo/client/react';

import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { Skeleton } from '@/components/ui/skeleton';
import { CatListItem } from './cat-list-item';
import { GetCatsQuery } from './cat-list.queries';

export const CatList = () => {
  const { data } = useSuspenseQuery(GetCatsQuery);
  const { cats } = data;

  if (cats.length === 0) {
    return <EmptyBanner title="No cats yet." />;
  }

  return (
    <ul className="grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cats.map((cat) => (
        <CatListItem key={cat.id} cat={cat} />
      ))}
    </ul>
  );
};

export function CatListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <ul className="grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <li key={i}>
          <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
            <Skeleton className="h-84 w-full rounded-none" />
            <div className="flex items-start justify-between gap-2 px-4 pb-4 pt-4">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <Skeleton className="h-5 w-3/5" />
                <Skeleton className="h-4 w-2/5" />
              </div>
              <div className="flex shrink-0 gap-2">
                <Skeleton className="size-8 rounded-md" />
                <Skeleton className="size-8 rounded-md" />
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
