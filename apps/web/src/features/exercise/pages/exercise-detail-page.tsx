import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { BackButton } from '@/components/atoms/BackButton';
import { PreloadQuery } from '@/lib/apollo/server';
import { ExerciseDocument } from '@/lib/graphql/__generated__/graphql';
import {
  ExerciseDetail,
  ExerciseDetailSkeleton,
} from '../components/exercise/exercise-detail';

export default function ExerciseDetailPage({ slug }: { slug: string }) {
  return (
    <PageWrapper title="Exercise" actions={<BackButton />}>
      <PreloadQuery query={ExerciseDocument} variables={{ slug }}>
        <Suspense fallback={<ExerciseDetailSkeleton />}>
          <ExerciseDetail slug={slug} />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
