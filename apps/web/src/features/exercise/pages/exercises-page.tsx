import { PageWrapper } from '@/components/molecules/PageWrapper';
import { MuscleGroupModal } from '../components/muscle-group/muscle-group-modal';
import { ExerciseTypeModal } from '../components/exercise-type/exercise-type-modal';
import { EquipmentModal } from '../components/equipment/equipment-modal';

export default function ExercisesPage() {
  return (
    <PageWrapper
      title="Exercises"
      description="Explore exercises with detailed guides and variations"
      actions={
        <>
          <MuscleGroupModal />
          <ExerciseTypeModal />
          <EquipmentModal />
        </>
      }
    >
      <div></div>
    </PageWrapper>
  );
}
