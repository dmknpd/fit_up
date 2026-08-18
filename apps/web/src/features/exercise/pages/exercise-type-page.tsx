import { Suspense } from 'react';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { DataTableSkeleton } from '@/components/molecules/DataTable';
import { ActionMenu } from '../components/action-menu';
import { ExerciseTypeTable } from '../components/exercise-type/table/exercise-type-table';
import { CreateExerciseTypeModal } from '../components/exercise-type/modals/create-exercise-type-modal';
import { GetExerciseTypesQuery } from '../components/exercise-type/table/exercise-type-table.queries';

export default function ExerciseTypePage() {
  return (
    <PageWrapper
      title="Exercise Types"
      description="Manage exercise types and categories"
      actions={
        <>
          <CreateExerciseTypeModal />
          <ActionMenu />
        </>
      }
    >
      <PreloadQuery query={GetExerciseTypesQuery}>
        <Suspense fallback={<DataTableSkeleton />}>
          <ExerciseTypeTable />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
