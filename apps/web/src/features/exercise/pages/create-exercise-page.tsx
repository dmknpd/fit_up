import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { FormCard } from '@/components/molecules/FormCard';
import { BackButton } from '@/components/atoms/BackButton';
import { ExerciseForm } from '../components/exercise/form/exercise-form';

export default function CreateExercisePage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.EXERCISE_CREATE}
      actions={<BackButton />}
    >
      <FormCard>
        <ExerciseForm />
      </FormCard>
    </PageWrapper>
  );
}
