import { useQuery } from '@apollo/client/react';
import { Skeleton } from '@/components/ui/skeleton';
import { MyBodyMetricsDocument } from '@/lib/graphql/__generated__/graphql';
import { ErrorBanner } from '@/components/atoms/ErrorBanner';
import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { WeightChart } from './weight-chart';
import { StatGrid } from './stat-grid';
import { Separator } from '@/components/ui/separator';
import type { DateFilterValue } from '@/components/atoms/DateFilter';

export function StatContent({ filter }: { filter?: DateFilterValue }) {
  const { data, loading, error } = useQuery(MyBodyMetricsDocument, {
    variables: { filter },
  });

  if (loading) {
    return <StatContentSkeleton />;
  }

  if (error) {
    return (
      <ErrorBanner message="Failed to load metrics. Please try again later." />
    );
  }

  const metrics = data?.myBodyMetrics ?? [];

  if (!metrics.length) {
    return (
      <EmptyBanner
        title="No body metrics recorded yet."
        description="Start by adding your first weight entry on the Body Metrics page."
      />
    );
  }

  return (
    <>
      <StatGrid data={metrics} />
      <WeightChart data={metrics} />
    </>
  );
}

function StatContentSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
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
