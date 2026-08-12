import { Suspense } from 'react';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { ExerciseTypesDocument } from '@/lib/graphql/__generated__/graphql';
import { ExerciseTypeTable } from '../components/exercise-type/exercise-type-table';
import { CreateExerciseTypeModal } from '../components/exercise-type/create-exercise-type-modal';
import { DataTableSkeleton } from '@/components/molecules/DataTable';
import { ActionMenu } from '../components/action-menu';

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
      <PreloadQuery query={ExerciseTypesDocument}>
        <Suspense fallback={<DataTableSkeleton />}>
          <ExerciseTypeTable />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
