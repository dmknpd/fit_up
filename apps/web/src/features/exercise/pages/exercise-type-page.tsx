import { PageWrapper } from '@/components/molecules/PageWrapper';
import { ExerciseTypeTable } from '../components/exercise-type/exercise-type-table';
import { ExerciseTypeModal } from '../components/exercise-type/exercise-type-modal';

export default function ExerciseTypePage() {
  return (
    <PageWrapper
      title="Exercise Types"
      description="Manage exercise types and categories"
      actions={<ExerciseTypeModal />}
    >
      <ExerciseTypeTable />
    </PageWrapper>
  );
}
