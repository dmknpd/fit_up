import { PageWrapper } from '@/components/molecules/PageWrapper';
import { MuscleGroupTable } from '../components/muscle-group/muscle-group-table';
import { MuscleGroupModal } from '../components/muscle-group/muscle-group-modal';

export default function MuscleGroupPage() {
  return (
    <PageWrapper
      title="Muscle Groups"
      description="Manage muscle groups"
      actions={<MuscleGroupModal />}
    >
      <MuscleGroupTable />
    </PageWrapper>
  );
}
