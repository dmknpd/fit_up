import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { FormCard } from '@/components/molecules/FormCard';
import { BackButton } from '@/components/atoms/BackButton';
import { PreloadQuery } from '@/lib/apollo/server';
import { GetWorkoutPlanQuery } from '../components/workout-plan/form/workout-plan-form.queries';
import {
  UpdateWorkoutPlanForm,
  UpdateWorkoutPlanFormSkeleton,
} from '../components/workout-plan/form/update-workout-plan-form';

export default function UpdateWorkoutPlanPage({ id }: { id: string }) {
  return (
    <PageWrapper title="Edit Workout Plan" actions={<BackButton />}>
      <FormCard>
        <PreloadQuery query={GetWorkoutPlanQuery} variables={{ id }}>
          <Suspense fallback={<UpdateWorkoutPlanFormSkeleton />}>
            <UpdateWorkoutPlanForm id={id} />
          </Suspense>
        </PreloadQuery>
      </FormCard>
    </PageWrapper>
  );
}
