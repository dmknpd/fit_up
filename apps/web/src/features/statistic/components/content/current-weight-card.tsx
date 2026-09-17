import { Scale } from 'lucide-react';
import { StatCard } from '../stat-card';
import { DeltaBadge } from '../delta/delta-badge';

interface CurrentWeightCardProps {
  weightKg: number | null;
  delta: number;
  className?: string;
}

export function CurrentWeightCard({
  weightKg,
  delta,
  className,
}: CurrentWeightCardProps) {
  return (
    <StatCard title="Current weight" className={className}>
      {weightKg === null ? (
        <span className="text-sm text-muted-foreground">
          No weight logged yet
        </span>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <Scale className="size-5 text-muted-foreground" />
          <span className="text-2xl font-bold tabular-nums">
            {weightKg}
            <span className="text-sm font-normal text-muted-foreground">
              {' '}
              kg
            </span>
          </span>
          <DeltaBadge delta={delta} />
        </div>
      )}
    </StatCard>
  );
}
