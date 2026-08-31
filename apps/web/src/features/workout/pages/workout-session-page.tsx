import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { BackButton } from '@/components/atoms/BackButton';
import { PreloadQuery } from '@/lib/apollo/server';
import {
  WorkoutSessionTracking,
  WorkoutSessionTrackingSkeleton,
} from '../components/workout-session/tracking/workout-session-tracking';
import { GetActiveWorkoutSessionQuery } from '../components/workout-session/tracking/workout-session-tracking.queries';

export default function WorkoutSessionPage() {
  return (
    <PageWrapper title="Workout session" actions={<BackButton />}>
      <PreloadQuery query={GetActiveWorkoutSessionQuery}>
        <Suspense fallback={<WorkoutSessionTrackingSkeleton />}>
          <WorkoutSessionTracking />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
