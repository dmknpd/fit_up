'use client';

import { differenceInMinutes } from 'date-fns';
import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { WorkoutSessionHistoryItem_WorkoutSessionFragment } from '@/lib/graphql/__generated__/graphql';
import { ROUTES } from '@/lib/routes';
import { formatDate } from '@/lib/utils';
import { SessionStatusBadge } from './workout-session-status';

const MAX_DISPLAYABLE_DURATION_MINUTES = 5 * 60;

interface WorkoutSessionHistoryListItemProps {
  session: WorkoutSessionHistoryItem_WorkoutSessionFragment;
}

export function WorkoutSessionHistoryListItem({
  session,
}: WorkoutSessionHistoryListItemProps) {
  const endedAt = session.endedAt ? new Date(session.endedAt) : null;
  const rawDurationMinutes = endedAt
    ? differenceInMinutes(endedAt, new Date(session.startedAt))
    : null;

  const durationMinutes =
    rawDurationMinutes && rawDurationMinutes <= MAX_DISPLAYABLE_DURATION_MINUTES
      ? rawDurationMinutes
      : null;

  const {
    xpAwarded,
    workoutPlan: { xpReward },
  } = session;

  return (
    <li>
      <Link href={ROUTES.WORKOUT_HISTORY(session.id)} className="block">
        <Card className="cursor-pointer gap-0 py-0 transition-transform hover:scale-[1.02]">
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
              <SessionStatusBadge xpAwarded={xpAwarded} xpReward={xpReward} />
              <Badge variant="secondary">{xpAwarded} XP</Badge>
            </div>
          </div>
        </Card>
      </Link>
    </li>
  );
}
