import { Suspense } from 'react';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { EquipmentsDocument } from '@/lib/graphql/__generated__/graphql';
import { EquipmentTable } from '../components/equipment/equipment-table';
import { CreateEquipmentModal } from '../components/equipment/create-equipment-modal';
import { DataTableSkeleton } from '@/components/molecules/DataTable';
import { ActionMenu } from '../components/action-menu';

export default function EquipmentPage() {
  return (
    <PageWrapper
      title="Equipment"
      description="Manage exercise equipment"
      actions={
        <>
          <CreateEquipmentModal />
          <ActionMenu />
        </>
      }
    >
      <PreloadQuery query={EquipmentsDocument}>
        <Suspense fallback={<DataTableSkeleton />}>
          <EquipmentTable />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
