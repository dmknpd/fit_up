import { Suspense } from 'react';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { PreloadQuery } from '@/lib/apollo/server';
import { DataTableSkeleton } from '@/components/molecules/DataTable';
import { ExerciseMenu } from '../components/exercise-menu';
import { ExerciseTypeTable } from '../components/exercise-type/table/exercise-type-table';
import { CreateExerciseTypeModal } from '../components/exercise-type/modals/create-exercise-type-modal';
import { GetExerciseTypesQuery } from '../components/exercise-type/table/exercise-type-table.queries';

export default function ExerciseTypePage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.EXERCISE_TYPES}
      actions={
        <>
          <CreateExerciseTypeModal />
          <ExerciseMenu />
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
