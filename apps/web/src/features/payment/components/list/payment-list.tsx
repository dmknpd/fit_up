'use client';

import { startTransition, useState } from 'react';
import { useSuspenseQuery } from '@apollo/client/react';

import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { Pagination } from '@/components/molecules/Pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { PaymentListItem } from './payment-list-item';
import { GetMyPaymentsQuery, PAYMENTS_PAGE_SIZE } from './payment.queries';

export const PaymentList = () => {
  const [page, setPage] = useState(1);
  const { data } = useSuspenseQuery(GetMyPaymentsQuery, {
    variables: { page, limit: PAYMENTS_PAGE_SIZE },
  });
  const { items, pagination } = data.myPayments;

  if (items.length === 0) {
    return <EmptyBanner title="No payments yet." />;
  }

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex list-none flex-col gap-3">
        {items.map((payment) => (
          <PaymentListItem key={payment.id} payment={payment} />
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

export function PaymentListSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul className="flex list-none flex-col gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <li key={i}>
          <div className="flex items-center justify-between gap-4 rounded-xl px-4 py-3 ring-1 ring-foreground/10">
            <div className="flex flex-col gap-1">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-48" />
            </div>

            <div className="flex flex-col shrink-0 items-end gap-2">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
