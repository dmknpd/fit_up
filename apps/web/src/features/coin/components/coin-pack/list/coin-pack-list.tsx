'use client';

import { startTransition, useState } from 'react';
import { useSuspenseQuery } from '@apollo/client/react';

import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { Pagination } from '@/components/molecules/Pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { CoinPackListItem } from './coin-pack-list-item';
import {
  COIN_PACKS_PAGE_SIZE,
  GetCoinPacksQuery,
} from './coin-pack-list.queries';

export const CoinPackList = () => {
  const [page, setPage] = useState(1);
  const { data } = useSuspenseQuery(GetCoinPacksQuery, {
    variables: { page, limit: COIN_PACKS_PAGE_SIZE },
  });
  const { items, pagination } = data.coinPacks;

  if (items.length === 0) {
    return <EmptyBanner title="No coin packs yet." />;
  }

  return (
    <div className="flex flex-col gap-4">
      <ul className="grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((coinPack) => (
          <CoinPackListItem key={coinPack.id} coinPack={coinPack} />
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

export function CoinPackListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <ul className="grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <li key={i}>
          <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
            <Skeleton className="h-56 w-full rounded-none" />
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
