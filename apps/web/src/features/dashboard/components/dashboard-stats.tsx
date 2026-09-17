import { Dumbbell } from 'lucide-react';

import { StatCard } from '@/features/statistic/components/stat-card';
import { CurrentWeightCard } from '@/features/statistic/components/content/current-weight-card';

interface DashboardStatsProps {
  totalWorkouts: number;
  latestWeight: number | null;
  weightDelta: number;
}

export function DashboardStats({
  totalWorkouts,
  latestWeight,
  weightDelta,
}: DashboardStatsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <StatCard title="Total Workouts">
        <div className="flex items-center gap-2">
          <Dumbbell className="size-5 text-muted-foreground" />
          <span className="text-2xl font-bold tabular-nums">
            {totalWorkouts}
          </span>
        </div>
      </StatCard>

      <CurrentWeightCard
        weightKg={latestWeight}
        delta={weightDelta}
        className="sm:col-span-2"
      />
    </div>
  );
}
