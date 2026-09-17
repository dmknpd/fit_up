import { SectionCard } from '@/components/molecules/SectionCard';
import { WeightChart } from '@/features/statistic/components/content/weight-chart';
import type { StatisticContent_BodyMetricDataFragment } from '@/lib/graphql/__generated__/graphql';
import { ROUTES } from '@/lib/routes';

interface WeightSectionProps {
  metrics: StatisticContent_BodyMetricDataFragment[];
}

export function WeightSection({ metrics }: WeightSectionProps) {
  return (
    <SectionCard
      title="Weight"
      link={{ href: ROUTES.STATISTIC, label: 'All stats' }}
      className="h-full"
    >
      {metrics.length === 0 ? (
        <div className="flex aspect-video items-center justify-center px-4 text-center text-sm text-muted-foreground">
          No body metrics recorded yet
        </div>
      ) : (
        <WeightChart data={metrics} />
      )}
    </SectionCard>
  );
}
