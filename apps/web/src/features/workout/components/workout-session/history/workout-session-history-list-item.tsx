'use client';

import { differenceInMinutes } from 'date-fns';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { WorkoutSessionHistoryItem_WorkoutSessionFragment } from '@/lib/graphql/__generated__/graphql';
import { formatDate } from '@/lib/utils';

interface WorkoutSessionHistoryListItemProps {
  session: WorkoutSessionHistoryItem_WorkoutSessionFragment;
}

type SessionStatus = 'completed' | 'partial' | 'aborted';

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

export function WorkoutSessionHistoryListItem({
  session,
}: WorkoutSessionHistoryListItemProps) {
  const endedAt = session.endedAt ? new Date(session.endedAt) : null;
  const durationMinutes = endedAt
    ? differenceInMinutes(endedAt, new Date(session.startedAt))
    : null;

  const {
    xpAwarded,
    workoutPlan: { xpReward },
  } = session;
  const status: SessionStatus =
    xpAwarded === 0
      ? 'aborted'
      : xpAwarded >= xpReward
        ? 'completed'
        : 'partial';

  const { label, className } = sessionStatusConfig[status];

  return (
    <li>
      <Card className="gap-0 py-0">
        <div className="flex items-center justify-between gap-4 px-(--card-spacing) py-3">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="truncate font-medium capitalize">
              {session.workoutPlan.title}
            </span>
            <span className="text-sm text-muted-foreground">
              {formatDate(session.startedAt)}
              {durationMinutes !== null && ` · ${durationMinutes} min`}
            </span>
          </div>

          <div className="flex flex-col shrink-0 items-end gap-2">
            <Badge className={className}>{label}</Badge>
            <Badge variant="secondary">{xpAwarded} XP</Badge>
          </div>
        </div>
      </Card>
    </li>
  );
}
