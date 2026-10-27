'use client';

import { startTransition, useState } from 'react';
import { useSuspenseQuery } from '@apollo/client/react';

import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { Pagination } from '@/components/molecules/Pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { CoinTransactionListItem } from './coin-transaction-list-item';
import {
  COIN_TRANSACTIONS_PAGE_SIZE,
  GetMyCoinTransactionsQuery,
} from './coin-transaction.queries';

export const CoinTransactionList = () => {
  const [page, setPage] = useState(1);
  const { data } = useSuspenseQuery(GetMyCoinTransactionsQuery, {
    variables: { page, limit: COIN_TRANSACTIONS_PAGE_SIZE },
  });
  const { items, pagination } = data.myCoinTransactions;

  if (items.length === 0) {
    return <EmptyBanner title="No coin transactions yet." />;
  }

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex list-none flex-col gap-3">
        {items.map((transaction) => (
          <CoinTransactionListItem
            key={transaction.id}
            transaction={transaction}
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
    </div>
  );
};

export function CoinTransactionListSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul className="flex list-none flex-col gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <li key={i}>
          <div className="flex items-center justify-between gap-4 rounded-xl px-4 py-3 ring-1 ring-foreground/10">
            <div className="flex items-center gap-3">
              <Skeleton className="size-9 rounded-full" />
              <div className="flex flex-col gap-1">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>

            <div className="flex shrink-0 items-end gap-2">
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
