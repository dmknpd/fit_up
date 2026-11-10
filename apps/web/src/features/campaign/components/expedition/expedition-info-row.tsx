import type { ReactNode } from 'react';

interface ExpeditionInfoRowProps {
  icon?: ReactNode;
  label: string;
  value: ReactNode;
}

export const ExpeditionInfoRow = ({
  icon,
  label,
  value,
}: ExpeditionInfoRowProps) => (
  <div className="flex items-center justify-between gap-4">
    <span className="flex items-center gap-1.5 text-muted-foreground sm:text-lg">
      {icon}
      {label}
    </span>
    <span className="font-medium tabular-nums sm:text-lg">{value}</span>
  </div>
);
