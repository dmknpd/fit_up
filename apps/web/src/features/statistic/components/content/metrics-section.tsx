import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { WeightChart } from './weight-chart';
import { StatGrid } from '../stat-grid';
import type { StatisticContent_BodyMetricDataFragment } from '@/lib/graphql/__generated__/graphql';

interface MetricsSectionProps {
  data: StatisticContent_BodyMetricDataFragment[];
}

export function MetricsSection({ data }: MetricsSectionProps) {
  if (!data.length) {
    return (
      <EmptyBanner
        title="No body metrics recorded yet"
        description="Start by adding your first weight entry"
      />
    );
  }

  return (
    <div className="space-y-4">
      <StatGrid data={data} />
      <WeightChart data={data} />
    </div>
  );
}
