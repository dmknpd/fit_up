import { Suspense } from 'react';
import { gql } from '@apollo/client';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { DataTableSkeleton } from '@/components/molecules/DataTable';
import { ActionMenu } from '../components/action-menu';
import { MuscleGroupTable } from '../components/muscle-group/muscle-group-table';
import { CreateMuscleGroupModal } from '../components/muscle-group/create-muscle-group-modal';
import { GetMuscleGroupsDocument } from '@/lib/graphql/__generated__/graphql';

// eslint-disable-next-line no-constant-condition
if (false) {
  gql`
    query GetMuscleGroups {
      muscleGroups {
        ...MuscleGroupTable_muscleGroup
      }
    }
  `;
}

export default function MuscleGroupPage() {
  return (
    <PageWrapper
      title="Muscle Groups"
      description="Manage muscle groups"
      actions={
        <>
          <CreateMuscleGroupModal />
          <ActionMenu />
        </>
      }
    >
      <PreloadQuery query={GetMuscleGroupsDocument}>
        <Suspense fallback={<DataTableSkeleton />}>
          <MuscleGroupTable />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}