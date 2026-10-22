import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { FormCard } from '@/components/molecules/FormCard';
import { BackButton } from '@/components/atoms/BackButton';
import { PreloadQuery } from '@/lib/apollo/server';
import { GetWorkoutPlanQuery } from '../components/workout-plan/form/workout-plan-form.queries';
import {
  UpdateWorkoutPlanForm,
  UpdateWorkoutPlanFormSkeleton,
} from '../components/workout-plan/form/update-workout-plan-form';

export default function UpdateWorkoutPlanPage({ slug }: { slug: string }) {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.WORKOUT_EDIT}
      actions={<BackButton />}
    >
      <FormCard>
        <PreloadQuery query={GetWorkoutPlanQuery} variables={{ slug }}>
          <Suspense fallback={<UpdateWorkoutPlanFormSkeleton />}>
            <UpdateWorkoutPlanForm slug={slug} />
          </Suspense>
        </PreloadQuery>
      </FormCard>
    </PageWrapper>
  );
}
