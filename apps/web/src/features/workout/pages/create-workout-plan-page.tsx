import { PageWrapper } from '@/components/molecules/PageWrapper';
import { FormCard } from '@/components/molecules/FormCard';
import { BackButton } from '@/components/atoms/BackButton';
import { WorkoutPlanForm } from '../components/workout-plan/form/workout-plan-form';

export default function CreateWorkoutPlanPage() {
  return (
    <PageWrapper title="Add Workout Plan" actions={<BackButton />}>
      <FormCard>
        <WorkoutPlanForm />
      </FormCard>
    </PageWrapper>
  );
}
