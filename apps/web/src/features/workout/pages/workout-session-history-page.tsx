import { Suspense } from 'react';

import { BackButton } from '@/components/atoms/BackButton';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import {
  WorkoutSessionHistoryList,
  WorkoutSessionHistoryListSkeleton,
} from '../components/workout-session/history/workout-session-history-list';
import {
  GetWorkoutSessionsHistoryQuery,
  WORKOUT_SESSIONS_PAGE_SIZE,
} from '../components/workout-session/history/workout-session-history.queries';

export default function WorkoutSessionHistoryPage() {
  return (
    <PageWrapper title="Workout history" actions={<BackButton />}>
      <PreloadQuery
        query={GetWorkoutSessionsHistoryQuery}
        variables={{ page: 1, limit: WORKOUT_SESSIONS_PAGE_SIZE }}
      >
        <Suspense fallback={<WorkoutSessionHistoryListSkeleton />}>
          <WorkoutSessionHistoryList />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
