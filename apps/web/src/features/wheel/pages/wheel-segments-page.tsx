import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { AdminOnly } from '@/lib/auth/auth-context';

import { WheelMenu } from '../components/wheel-menu';
import { CreateWheelSegmentModal } from '../components/segment/modals/create-wheel-segment-modal';

export default function WheelSegmentsPage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.WHEEL_SEGMENTS}
      actions={
        <AdminOnly>
          <>
            <CreateWheelSegmentModal />
            <WheelMenu />
          </>
        </AdminOnly>
      }
    >
      coming soon
    </PageWrapper>
  );
}
