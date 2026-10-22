import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { BackButton } from '@/components/atoms/BackButton';
import { PreloadQuery } from '@/lib/apollo/server';
import {
  WorkoutPlanDetail,
  WorkoutPlanDetailSkeleton,
} from '../components/workout-plan/detail/workout-plan-detail';
import { GetWorkoutPlanDetailQuery } from '../components/workout-plan/detail/workout-plan-detail.queries';

export default function WorkoutDetailPage({ slug }: { slug: string }) {
  return (
    <PageWrapper pageMetadata={PAGE_METADATA.WORKOUT} actions={<BackButton />}>
      <PreloadQuery query={GetWorkoutPlanDetailQuery} variables={{ slug }}>
        <Suspense fallback={<WorkoutPlanDetailSkeleton />}>
          <WorkoutPlanDetail slug={slug} />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
