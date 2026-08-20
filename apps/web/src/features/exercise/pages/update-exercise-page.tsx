import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { FormCard } from '@/components/molecules/FormCard';
import { BackButton } from '@/components/atoms/BackButton';
import { PreloadQuery } from '@/lib/apollo/server';
import { GetExerciseQuery } from '../components/exercise/detail/exercise-detail.queries';
import {
  UpdateExerciseForm,
  UpdateExerciseFormSkeleton,
} from '../components/exercise/form/update-exercise-form';

export default function UpdateExercisePage({ slug }: { slug: string }) {
  return (
    <PageWrapper title="Edit Exercise" actions={<BackButton />}>
      <FormCard>
        <PreloadQuery query={GetExerciseQuery} variables={{ slug }}>
          <Suspense fallback={<UpdateExerciseFormSkeleton />}>
            <UpdateExerciseForm slug={slug} />
          </Suspense>
        </PreloadQuery>
      </FormCard>
    </PageWrapper>
  );
}
