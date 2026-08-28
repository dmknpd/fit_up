import { Suspense } from 'react';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { DataTableSkeleton } from '@/components/molecules/DataTable';
import { ActionMenu } from '../components/action-menu';
import { EquipmentTable } from '../components/equipment/table/equipment-table';
import { CreateEquipmentModal } from '../components/equipment/modals/create-equipment-modal';
import { GetEquipmentsQuery } from '../components/equipment/table/equipment-table.queries';

export default function EquipmentPage() {
  return (
    <PageWrapper
      title="Equipments"
      description="Manage exercise equipment"
      actions={
        <>
          <CreateEquipmentModal />
          <ActionMenu />
        </>
      }
    >
      <PreloadQuery query={GetEquipmentsQuery}>
        <Suspense fallback={<DataTableSkeleton />}>
          <EquipmentTable />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
