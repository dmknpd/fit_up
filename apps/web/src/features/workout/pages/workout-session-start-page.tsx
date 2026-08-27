import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { BackButton } from '@/components/atoms/BackButton';
import { PreloadQuery } from '@/lib/apollo/server';
import {
  WorkoutSessionStart,
  WorkoutSessionStartSkeleton,
} from '../components/workout-session/start/workout-session-start';
import { GetWorkoutPlanForSessionQuery } from '../components/workout-session/start/workout-session-start.queries';

export default function WorkoutSessionStartPage({ slug }: { slug: string }) {
  return (
    <PageWrapper title="Workout session" actions={<BackButton />}>
      <PreloadQuery query={GetWorkoutPlanForSessionQuery} variables={{ slug }}>
        <Suspense fallback={<WorkoutSessionStartSkeleton />}>
          <WorkoutSessionStart slug={slug} />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
