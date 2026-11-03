import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { BackButton } from '@/components/atoms/BackButton';
import { PreloadQuery } from '@/lib/apollo/server';
import {
  ExerciseDetail,
  ExerciseDetailSkeleton,
} from '../components/exercise/detail/exercise-detail';
import { GetExerciseQuery } from '../components/exercise/detail/exercise-detail.queries';

export default function ExerciseDetailPage({ slug }: { slug: string }) {
  return (
    <PageWrapper pageMetadata={PAGE_METADATA.EXERCISE} actions={<BackButton />}>
      <PreloadQuery query={GetExerciseQuery} variables={{ slug }}>
        <Suspense fallback={<ExerciseDetailSkeleton />}>
          <ExerciseDetail slug={slug} />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
