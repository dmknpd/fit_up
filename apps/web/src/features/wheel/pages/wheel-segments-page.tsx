import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { PreloadQuery } from '@/lib/apollo/server';
import { DataTableSkeleton } from '@/components/molecules/DataTable';

import { WheelMenu } from '../components/wheel-menu';
import { CreateWheelSegmentModal } from '../components/segment/modals/create-wheel-segment-modal';
import { WheelSegmentTable } from '../components/segment/table/wheel-segment-table';
import { GetWheelSegmentsQuery } from '../components/segment/table/wheel-segment-table.queries';

export default function WheelSegmentsPage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.WHEEL_SEGMENTS}
      actions={
        <>
          <CreateWheelSegmentModal />
          <WheelMenu />
        </>
      }
    >
      <PreloadQuery query={GetWheelSegmentsQuery}>
        <Suspense fallback={<DataTableSkeleton />}>
          <WheelSegmentTable />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
