import { Suspense } from 'react';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { DataTableSkeleton } from '@/components/molecules/DataTable';
import { ExerciseMenu } from '../components/exercise-menu';
import { CreateMuscleGroupModal } from '../components/muscle-group/modals/create-muscle-group-modal';
import { GetMuscleGroupsQuery } from '../components/muscle-group/table/muscle-group-table.queries';
import { MuscleGroupTable } from '../components/muscle-group/table/muscle-group-table';

export default function MuscleGroupPage() {
  return (
    <PageWrapper
      title="Muscle Groups"
      description="Manage muscle groups"
      actions={
        <>
          <CreateMuscleGroupModal />
          <ExerciseMenu />
        </>
      }
    >
      <PreloadQuery query={GetMuscleGroupsQuery}>
        <Suspense fallback={<DataTableSkeleton />}>
          <MuscleGroupTable />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
