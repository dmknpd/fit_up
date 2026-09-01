import { Badge } from '@/components/ui/badge';

interface SessionStatusBadgeProps {
  xpAwarded: number;
  xpReward: number;
}

export type SessionStatus = 'completed' | 'partial' | 'aborted';

const sessionStatusConfig: Record<
  SessionStatus,
  { label: string; className: string }
> = {
  completed: {
    label: 'Completed',
    className:
      'bg-mint-600/10 text-mint-600 dark:bg-mint-400/15 dark:text-mint-400',
  },
  partial: {
    label: 'Partial',
    className:
      'bg-amber-600/10 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400',
  },
  aborted: {
    label: 'Aborted',
    className:
      'bg-destructive/10 text-destructive dark:bg-destructive/20 dark:text-destructive',
  },
};

export const SessionStatusBadge = ({
  xpAwarded,
  xpReward,
}: SessionStatusBadgeProps) => {
  const status: SessionStatus =
    xpAwarded === 0
      ? 'aborted'
      : xpAwarded >= xpReward
        ? 'completed'
        : 'partial';
  const { label, className } = sessionStatusConfig[status];

  return <Badge className={className}>{label}</Badge>;
};
