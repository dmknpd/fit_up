import { Suspense } from 'react';

import { BackButton } from '@/components/atoms/BackButton';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import {
  WorkoutSessionHistoryDetail,
  WorkoutSessionHistoryDetailSkeleton,
} from '../components/workout-session/history/detail/workout-session-history-detail';
import { GetWorkoutSessionHistoryDetailQuery } from '../components/workout-session/history/detail/workout-session-history-detail.queries';

export default function WorkoutSessionHistoryDetailPage({
  sessionId,
}: {
  sessionId: string;
}) {
  return (
    <PageWrapper title="Workout session" actions={<BackButton />}>
      <PreloadQuery
        query={GetWorkoutSessionHistoryDetailQuery}
        variables={{ id: sessionId }}
      >
        <Suspense fallback={<WorkoutSessionHistoryDetailSkeleton />}>
          <WorkoutSessionHistoryDetail sessionId={sessionId} />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
