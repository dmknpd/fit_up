import { DeltaIcon } from './delta-icon';

interface DeltaBadgeProps {
  delta: number;
}

export function DeltaBadge({ delta }: DeltaBadgeProps) {
  return (
    <div className="flex items-center gap-1 text-sm text-muted-foreground">
      <DeltaIcon delta={delta} />
      <span className="text-base">
        {delta === 0
          ? 'No change'
          : `${delta > 0 ? '+' : ''}${delta.toFixed(1)} kg from start`}
      </span>
    </div>
  );
}
