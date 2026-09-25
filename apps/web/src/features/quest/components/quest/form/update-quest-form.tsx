'use client';

import { useSuspenseQuery } from '@apollo/client/react';

import { Skeleton } from '@/components/ui/skeleton';
import { GetQuestQuery } from './quest-form.queries';
import { QuestForm } from './quest-form';

export function UpdateQuestForm({ slug }: { slug: string }) {
  const { data } = useSuspenseQuery(GetQuestQuery, {
    variables: { slug },
  });

  return <QuestForm quest={data.quest} />;
}

export function UpdateQuestFormSkeleton() {
  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <Skeleton className="h-4" />
        <Skeleton className="h-8" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4" />
        <Skeleton className="h-16" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4" />
        <Skeleton className="h-8" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4" />
        <Skeleton className="h-8" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4" />
        <Skeleton className="h-8" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4" />
        <Skeleton className="h-8" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4" />
        <Skeleton className="h-8" />
      </div>

      <div className="flex gap-2">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
    </div>
  );
}
