import { Suspense } from 'react';
import { gql } from '@apollo/client';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { BackButton } from '@/components/atoms/BackButton';
import { PreloadQuery } from '@/lib/apollo/server';
import {
  ExerciseDetail,
  ExerciseDetailSkeleton,
} from '../components/exercise/exercise-detail';
import { GetExerciseDocument } from '@/lib/graphql/__generated__/graphql';

// eslint-disable-next-line no-constant-condition
if (false) {
  gql`
    query GetExercise($slug: String!) {
      exercise(slug: $slug) {
        ...ExerciseDetail_exercise
      }
    }
  `;
}

export default function ExerciseDetailPage({ slug }: { slug: string }) {
  return (
    <PageWrapper title="Exercise" actions={<BackButton />}>
      <PreloadQuery query={GetExerciseDocument} variables={{ slug }}>
        <Suspense fallback={<ExerciseDetailSkeleton />}>
          <ExerciseDetail slug={slug} />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}