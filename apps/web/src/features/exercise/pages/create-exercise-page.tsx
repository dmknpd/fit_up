import { PageWrapper } from '@/components/molecules/PageWrapper';
import { BackButton } from '@/components/atoms/BackButton';
import { ExerciseForm } from '../components/exercise/form/exercise-form';

export default function CreateExercisePage() {
  return (
    <PageWrapper title="Add Exercise" actions={<BackButton />}>
      <ExerciseForm />
    </PageWrapper>
  );
}
