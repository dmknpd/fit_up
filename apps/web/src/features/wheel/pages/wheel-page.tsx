import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { PreloadQuery } from '@/lib/apollo/server';
import { AdminOnly } from '@/lib/auth/auth-context';

import { GetWheelSegmentsQuery } from '../components/segment/table/wheel-segment-table.queries';
import { Wheel, WheelSkeleton } from '../components/wheel/wheel';
import { WheelMenu } from '../components/wheel-menu';

export default function WheelPage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.WHEEL}
      actions={
        <AdminOnly>
          <WheelMenu />
        </AdminOnly>
      }
    >
      <PreloadQuery query={GetWheelSegmentsQuery}>
        <Suspense fallback={<WheelSkeleton />}>
          <Wheel />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
