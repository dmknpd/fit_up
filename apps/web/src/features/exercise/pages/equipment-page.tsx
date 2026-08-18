import { Suspense } from 'react';
import { gql } from '@apollo/client';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { DataTableSkeleton } from '@/components/molecules/DataTable';
import { ActionMenu } from '../components/action-menu';
import { EquipmentTable } from '../components/equipment/equipment-table';
import { CreateEquipmentModal } from '../components/equipment/create-equipment-modal';
import { GetEquipmentsDocument } from '@/lib/graphql/__generated__/graphql';

// eslint-disable-next-line no-constant-condition
if (false) {
  gql`
    query GetEquipments {
      equipments {
        ...EquipmentTable_equipment
      }
    }
  `;
}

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
      <PreloadQuery query={GetEquipmentsDocument}>
        <Suspense fallback={<DataTableSkeleton />}>
          <EquipmentTable />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}