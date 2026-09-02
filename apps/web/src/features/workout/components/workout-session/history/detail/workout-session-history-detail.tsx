'use client';

import { useMemo } from 'react';
import { useSuspenseQuery } from '@apollo/client/react';
import { differenceInMinutes } from 'date-fns';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate } from '@/lib/utils';
import { ExerciseCard } from '../../../workout-plan/detail/exercise-card';
import { WorkoutSessionXpProgress } from '../../tracking/xp-progress/workout-session-xp-progress';
import { GetWorkoutSessionHistoryDetailQuery } from './workout-session-history-detail.queries';
import { SessionStatusBadge } from '../workout-session-status';

interface WorkoutSessionHistoryDetailProps {
  sessionId: string;
}

export function WorkoutSessionHistoryDetail({
  sessionId,
}: WorkoutSessionHistoryDetailProps) {
  const { data } = useSuspenseQuery(GetWorkoutSessionHistoryDetailQuery, {
    variables: { id: sessionId },
  });

  const session = data.workoutSession;
  const { workoutPlan } = session;

  const exercises = useMemo(
    () =>
      [...workoutPlan.exercises].sort((a, b) => a.orderIndex - b.orderIndex),
    [workoutPlan],
  );

  const logsByExerciseId = useMemo(() => {
    const grouped = new Map<string, typeof session.logs>();

    for (const log of session.logs) {
      const logs = grouped.get(log.exerciseId) ?? [];
      logs.push(log);
      grouped.set(log.exerciseId, logs);
    }

    return grouped;
  }, [session.logs]);

  const endedAt = session.endedAt ? new Date(session.endedAt) : null;
  const durationMinutes = endedAt
    ? differenceInMinutes(endedAt, new Date(session.startedAt))
    : null;

  const isCompleted = session.xpAwarded >= workoutPlan.xpReward;

  return (
    <div className="flex flex-col gap-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold capitalize tracking-tight">
          {workoutPlan.title}
        </h1>
        <div className="flex items-center gap-2">
          <SessionStatusBadge
            xpAwarded={session.xpAwarded}
            xpReward={workoutPlan.xpReward}
          />
          <Badge variant="outline">{session.xpAwarded} XP</Badge>
        </div>
      </div>

      <p className="text-muted-foreground">
        {formatDate(session.startedAt)}
        {durationMinutes !== null && ` · ${durationMinutes} min`}
      </p>

      <WorkoutSessionXpProgress
        totalXp={workoutPlan.xpReward}
        currentXp={session.xpAwarded}
        muted={!isCompleted}
      />

      <ol className="space-y-3">
        {exercises.map((exercise) => {
          const logs = logsByExerciseId.get(exercise.exercise.id) ?? [];

          return (
            <li key={exercise.id}>
              <Card className="gap-0 py-0">
                <div className="px-(--card-spacing) pt-(--card-spacing)">
                  <ExerciseCard {...exercise} />
                </div>
                {logs.length > 0 && (
                  <div className="flex flex-col gap-1 px-(--card-spacing) pb-(--card-spacing) pt-3">
                    {logs.map((log) => (
                      <div
                        key={log.id}
                        className="flex items-center justify-between gap-4 rounded-lg bg-muted px-3 py-2"
                      >
                        <span className="font-medium">Set {log.setNumber}</span>
                        <span className="text-muted-foreground">
                          {log.reps && `${log.reps} reps`}
                          {log.reps && log.weight != null && ' × '}
                          {log.weight && `${log.weight} kg`}
                          {log.reps &&
                            log.weight &&
                            log.durationSeconds &&
                            `${log.durationSeconds}s`}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                {logs.length === 0 && (
                  <p className="px-(--card-spacing) pt-3 pb-(--card-spacing) text-sm text-muted-foreground">
                    No sets logged.
                  </p>
                )}
              </Card>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function WorkoutSessionHistoryDetailSkeleton() {
  return (
    <div className="flex flex-col gap-7 py-9">
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-6 w-48" />
        <div className="flex gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-14 rounded-full" />
        </div>
      </div>
      <Skeleton className="h-5 w-40" />
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
        <Skeleton className="h-5 w-full rounded-full" />
      </div>
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} className="h-80 w-full rounded-xl" />
      ))}
    </div>
  );
}
