'use client';

import { useState, useTransition } from 'react';
import { gql } from '@apollo/client';
import { useSuspenseQuery } from '@apollo/client/react';
import {
  DateFilter,
  type DateFilterValue,
} from '@/components/atoms/DateFilter';
import { PageContent } from '@/components/molecules/PageContent';
import { MetricsSection } from './metrics-section';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { GetMyBodyMetricsDocument } from '@/lib/graphql/__generated__/graphql';

// eslint-disable-next-line no-constant-condition
if (false) {
  gql`
    fragment StatisticContent_bodyMetricData on BodyMetricData {
      id
      weightKg
      bmi
      bodyFatPercent
      createdAt
    }
  `;
}

export function StatisticContent() {
  const [filter, setFilter] = useState<DateFilterValue>({});
  const [isPending, startTransition] = useTransition();

  const { data } = useSuspenseQuery(GetMyBodyMetricsDocument, {
    variables: { filter },
  });

  const metrics = data.myBodyMetrics;

  return (
    <PageContent
      isLoading={isPending}
      actions={
        <DateFilter
          value={filter}
          onChange={(f) => startTransition(() => setFilter(f))}
        />
      }
    >
      <MetricsSection data={metrics} />
    </PageContent>
  );
}

export function StatisticContentSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-9 w-50 rounded-lg" />
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Skeleton className="h-24 rounded-xl col-span-2" />
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />

        <Separator className="col-span-full my-1" />

        <Skeleton className="h-21 rounded-xl" />
        <Skeleton className="h-21 rounded-xl" />
        <Skeleton className="h-21 rounded-xl col-span-2" />
      </div>
      <Skeleton className="aspect-video rounded-xl" />
    </div>
  );
}