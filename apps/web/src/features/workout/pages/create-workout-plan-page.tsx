import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { FormCard } from '@/components/molecules/FormCard';
import { BackButton } from '@/components/atoms/BackButton';
import { WorkoutPlanForm } from '../components/workout-plan/form/workout-plan-form';

export default function CreateWorkoutPlanPage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.WORKOUT_CREATE}
      actions={<BackButton />}
    >
      <FormCard>
        <WorkoutPlanForm />
      </FormCard>
    </PageWrapper>
  );
}
