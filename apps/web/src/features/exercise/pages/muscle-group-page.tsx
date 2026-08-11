import { Suspense } from 'react';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { MuscleGroupsDocument } from '@/lib/graphql/__generated__/graphql';
import { MuscleGroupTable } from '../components/muscle-group/muscle-group-table';
import { MuscleGroupModal } from '../components/muscle-group/muscle-group-modal';
import { DataTableSkeleton } from '@/components/molecules/DataTable';

export default function MuscleGroupPage() {
  return (
    <PageWrapper
      title="Muscle Groups"
      description="Manage muscle groups"
      actions={<MuscleGroupModal />}
    >
      <PreloadQuery query={MuscleGroupsDocument}>
        <Suspense fallback={<DataTableSkeleton />}>
          <MuscleGroupTable />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
