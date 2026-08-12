import { PageWrapper } from '@/components/molecules/PageWrapper';
import { ActionMenu } from '../components/action-menu';
import { CreateExerciseModal } from '../components/create-exercise-modal';

export default function ExercisesPage() {
  return (
    <PageWrapper
      title="Exercises"
      description="Explore exercises with detailed guides and variations"
      actions={
        <>
          <CreateExerciseModal />
          <ActionMenu />
        </>
      }
    >
      <div></div>
    </PageWrapper>
  );
}
