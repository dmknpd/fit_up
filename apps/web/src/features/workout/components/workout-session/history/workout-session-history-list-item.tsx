'use client';

import { differenceInMinutes } from 'date-fns';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { WorkoutSessionHistoryItem_WorkoutSessionFragment } from '@/lib/graphql/__generated__/graphql';
import { formatDate } from '@/lib/utils';

type WorkoutSessionHistoryListItemProps = {
  session: WorkoutSessionHistoryItem_WorkoutSessionFragment;
};

export function WorkoutSessionHistoryListItem({
  session,
}: WorkoutSessionHistoryListItemProps) {
  const endedAt = session.endedAt ? new Date(session.endedAt) : null;
  const durationMinutes = endedAt
    ? differenceInMinutes(endedAt, new Date(session.startedAt))
    : null;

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

          <Badge variant="secondary">{session.xpAwarded} XP</Badge>
        </div>
      </Card>
    </li>
  );
}
