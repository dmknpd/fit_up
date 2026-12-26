'use client';

import { useMemo } from 'react';
import { useSuspenseQuery } from '@apollo/client/react';

import { Skeleton } from '@/components/ui/skeleton';
import { ActiveSessionBanner } from './active-session-banner';
import { CharacterCard } from './character/character-card';
import { DashboardExpedition } from './expedition/dashboard-expedition';
import {
  DashboardQuests,
  DashboardQuestsSkeleton,
} from './quest/dashboard-quests';
import { DashboardQuery, DASHBOARD_SESSIONS_LIMIT } from './dashboard.queries';
import { DashboardStats } from './dashboard-stats';
import { RecentWorkouts } from './workout/recent-workouts';
import { WeeklyActivityChart } from './weekly-activity-chart';
import { WeightSection } from './weight-section';
import { buildWeeklyActivity } from '../utils/stats';

export function DashboardContent() {
  const { data } = useSuspenseQuery(DashboardQuery, {
    variables: { sessionsLimit: DASHBOARD_SESSIONS_LIMIT },
  });

  const {
    character,
    activeWorkoutSession,
    activeExpedition,
    workoutSessions,
    myBodyMetrics,
    myQuests,
  } = data;

  const startedAt = useMemo(
    () => workoutSessions.items.map((session) => session.startedAt),
    [workoutSessions.items],
  );

  const activity = useMemo(() => buildWeeklyActivity(startedAt), [startedAt]);

  const latestMetric = myBodyMetrics[0];
  const firstMetric = myBodyMetrics[myBodyMetrics.length - 1];
  const weightDelta =
    latestMetric && firstMetric
      ? latestMetric.weightKg - firstMetric.weightKg
      : 0;

  return (
    <div className="space-y-4">
      {activeWorkoutSession && (
        <ActiveSessionBanner session={activeWorkoutSession} />
      )}

      <DashboardStats
        totalWorkouts={workoutSessions.pagination.totalCount}
        latestWeight={latestMetric?.weightKg ?? null}
        weightDelta={weightDelta}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <WeightSection metrics={myBodyMetrics} />
        <WeeklyActivityChart data={activity} />
      </div>

      <DashboardExpedition expedition={activeExpedition} />

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-3">
          <DashboardQuests quests={myQuests} />
        </div>

        <div className="flex min-w-0 flex-col gap-4 lg:col-span-2">
          <CharacterCard character={character} />
        </div>
      </div>

      <RecentWorkouts sessions={workoutSessions.items} />
    </div>
  );
}

export function DashboardContentSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-34 rounded-xl" />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl col-span-2" />
        <Skeleton className="h-28 rounded-xl col-span-full" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-72 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="min-w-0 lg:col-span-3">
          <DashboardQuestsSkeleton />
        </div>
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-2">
          <Skeleton className="h-96 flex-1 rounded-xl" />
        </div>
      </div>

      <div className="space-y-3">
        <Skeleton className="h-7 w-48 rounded-lg" />
        <Skeleton className="h-19 rounded-xl" />
        <Skeleton className="h-19 rounded-xl" />
      </div>
    </div>
  );
}
