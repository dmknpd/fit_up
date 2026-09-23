import type { ComponentProps } from 'react';

import { Badge } from '@/components/ui/badge';
import type { WorkoutSessionStatus } from '@/lib/graphql/__generated__/graphql';

interface SessionStatusBadgeProps {
  status: WorkoutSessionStatus;
}

const sessionStatusConfig = {
  active: { label: 'Active', variant: 'secondary' },
  completed: { label: 'Completed', variant: 'default' },
  partial: { label: 'Partial', variant: 'warning' },
  aborted: { label: 'Aborted', variant: 'destructive' },
} satisfies Record<
  WorkoutSessionStatus,
  { label: string; variant: ComponentProps<typeof Badge>['variant'] }
>;

export const SessionStatusBadge = ({ status }: SessionStatusBadgeProps) => {
  const { label, variant } = sessionStatusConfig[status];

  return <Badge variant={variant}>{label}</Badge>;
};
