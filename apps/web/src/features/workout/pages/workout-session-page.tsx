import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { BackButton } from '@/components/atoms/BackButton';
import { PreloadQuery } from '@/lib/apollo/server';
import {
  WorkoutSessionTracking,
  WorkoutSessionTrackingSkeleton,
} from '../components/workout-session/tracking/workout-session-tracking';
import { GetWorkoutSessionQuery } from '../components/workout-session/tracking/workout-session-tracking.queries';

export default function WorkoutSessionPage({
  sessionId,
}: {
  sessionId: string;
}) {
  return (
    <PageWrapper title="Workout session" actions={<BackButton />}>
      <PreloadQuery
        query={GetWorkoutSessionQuery}
        variables={{ id: sessionId }}
      >
        <Suspense fallback={<WorkoutSessionTrackingSkeleton />}>
          <WorkoutSessionTracking sessionId={sessionId} />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
