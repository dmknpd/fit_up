import { Suspense } from 'react';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { PreloadQuery } from '@/lib/apollo/server';
import { DataTableSkeleton } from '@/components/molecules/DataTable';
import { ExerciseMenu } from '../components/exercise-menu';
import { EquipmentTable } from '../components/equipment/table/equipment-table';
import { CreateEquipmentModal } from '../components/equipment/modals/create-equipment-modal';
import { GetEquipmentsQuery } from '../components/equipment/table/equipment-table.queries';

export default function EquipmentPage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.EQUIPMENTS}
      actions={
        <>
          <CreateEquipmentModal />
          <ExerciseMenu />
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
