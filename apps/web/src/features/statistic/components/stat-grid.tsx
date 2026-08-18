'use client';

import { useMemo } from 'react';
import { Separator } from '@/components/ui/separator';
import type { StatisticContent_BodyMetricDataFragment } from '@/lib/graphql/__generated__/graphql';
import { StatCard } from './stat-card';
import { DeltaBadge } from './delta/delta-badge';

interface StatGridProps {
  data: StatisticContent_BodyMetricDataFragment[];
}

export function StatGrid({ data }: StatGridProps) {
  const stats = useMemo(() => {
    // API returns data sorted by createdAt desc already
    const latest = data[0];
    const first = data[data.length - 1];

    const weights = data.map((m) => m.weightKg);
    const minWeight = Math.min(...weights);
    const maxWeight = Math.max(...weights);

    const delta = latest.weightKg - first.weightKg;

    return { latest, minWeight, maxWeight, delta };
  }, [data]);

  const { latest, minWeight, maxWeight, delta } = stats;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <StatCard title="Current weight" className="sm:col-span-2">
        <div className="flex items-center gap-2">
          <div className="text-3xl font-bold tabular-nums">
            {latest.weightKg}
            <span className="text-lg font-normal text-muted-foreground">
              {' '}
              kg
            </span>
          </div>
          <DeltaBadge delta={delta} />
        </div>
      </StatCard>

      <StatCard title="BMI">
        <span className="text-2xl font-bold tabular-nums">{latest.bmi}</span>
      </StatCard>

      <StatCard title="Body Fat">
        <span className="text-2xl font-bold tabular-nums">
          {latest.bodyFatPercent}
          <span className="text-sm font-normal text-muted-foreground"> %</span>
        </span>
      </StatCard>

      <Separator className="col-span-full my-1" />

      <StatCard title="Min weight">
        <span className="text-xl font-semibold tabular-nums">
          {minWeight}
          <span className="text-sm font-normal text-muted-foreground"> kg</span>
        </span>
      </StatCard>

      <StatCard title="Max weight">
        <span className="text-xl font-semibold tabular-nums">
          {maxWeight}
          <span className="text-sm font-normal text-muted-foreground"> kg</span>
        </span>
      </StatCard>

      <StatCard title="Total records" className="sm:col-span-2">
        <span className="text-xl font-semibold tabular-nums">
          {data.length}
        </span>
      </StatCard>
    </div>
  );
}
