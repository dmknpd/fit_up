'use client';

import { startTransition, useState } from 'react';
import { useSuspenseQuery } from '@apollo/client/react';

import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { Pagination } from '@/components/molecules/Pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { QuestListItem } from './quest-list-item';
import { GetQuestsQuery, QUESTS_PAGE_SIZE } from './quest-list.queries';

export const QuestList = () => {
  const [page, setPage] = useState(1);
  const { data } = useSuspenseQuery(GetQuestsQuery, {
    variables: { page, limit: QUESTS_PAGE_SIZE },
  });
  const { items, pagination } = data.quests;

  if (items.length === 0) {
    return <EmptyBanner title="No quests yet." />;
  }

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex list-none flex-col gap-3">
        {items.map((quest) => (
          <QuestListItem key={quest.id} quest={quest} />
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

export function QuestListSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul className="flex list-none flex-col gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <li key={i}>
          <div className="flex items-center justify-between gap-4 rounded-xl px-4 py-3 ring-1 ring-foreground/10">
            <div className="flex flex-col gap-1">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-48" />
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
