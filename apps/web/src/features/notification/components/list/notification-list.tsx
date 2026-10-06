'use client';

import { startTransition, useState } from 'react';
import { useSuspenseQuery } from '@apollo/client/react';

import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { Pagination } from '@/components/molecules/Pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { useNotificationsReadObserver } from '../../hooks/use-mark-notifications-read-observer';
import { NotificationListItem } from './notification-list-item';
import {
  MyNotificationsQuery,
  NOTIFICATIONS_PAGE_SIZE,
} from './notification-list.queries';

export const NotificationList = () => {
  const [page, setPage] = useState(1);
  const { data } = useSuspenseQuery(MyNotificationsQuery, {
    variables: { page, limit: NOTIFICATIONS_PAGE_SIZE },
  });
  const observeOnView = useNotificationsReadObserver();
  const { items, pagination } = data.myNotifications;

  if (items.length === 0) {
    return <EmptyBanner title="No notifications yet." />;
  }

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex list-none flex-col gap-3">
        {items.map((item) => (
          <NotificationListItem
            key={item.id}
            notification={item}
            observe={observeOnView}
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

export function NotificationListSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul className="flex list-none flex-col gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <li key={i}>
          <div className="flex items-start gap-3 rounded-xl px-4 py-3 ring-1 ring-foreground/10">
            <Skeleton className="size-9 shrink-0 rounded-full" />

            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-64" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
