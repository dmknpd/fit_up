import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { BackButton } from '@/components/atoms/BackButton';
import { PreloadQuery } from '@/lib/apollo/server';
import { ExerciseDocument } from '@/lib/graphql/__generated__/graphql';
import {
  ExerciseDetail,
  ExerciseDetailSkeleton,
} from '../components/exercise/exercise-detail';

export default function ExerciseDetailPage({ id }: { id: string }) {
  return (
    <PageWrapper title="Exercise" actions={<BackButton />}>
      <PreloadQuery query={ExerciseDocument} variables={{ id }}>
        <Suspense fallback={<ExerciseDetailSkeleton />}>
          <ExerciseDetail id={id} />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
