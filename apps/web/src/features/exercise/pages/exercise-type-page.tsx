import { Suspense } from 'react';
import { gql } from '@apollo/client';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { DataTableSkeleton } from '@/components/molecules/DataTable';
import { ActionMenu } from '../components/action-menu';
import { ExerciseTypeTable } from '../components/exercise-type/exercise-type-table';
import { CreateExerciseTypeModal } from '../components/exercise-type/create-exercise-type-modal';
import { GetExerciseTypesDocument } from '@/lib/graphql/__generated__/graphql';

// eslint-disable-next-line no-constant-condition
if (false) {
  gql`
    query GetExerciseTypes {
      exerciseTypes {
        ...ExerciseTypeTable_exerciseType
      }
    }
  `;
}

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
      <PreloadQuery query={GetExerciseTypesDocument}>
        <Suspense fallback={<DataTableSkeleton />}>
          <ExerciseTypeTable />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}