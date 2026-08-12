import { PageWrapper } from '@/components/molecules/PageWrapper';
import { ActionMenu } from '../components/action-menu';
import { ExerciseModal } from '../components/exercise-modal';

export default function ExercisesPage() {
  return (
    <PageWrapper
      title="Exercises"
      description="Explore exercises with detailed guides and variations"
      actions={
        <>
          <ExerciseModal />
          <ActionMenu />
        </>
      }
    >
      <div></div>
    </PageWrapper>
  );
}
