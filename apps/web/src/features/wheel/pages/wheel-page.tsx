import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { AdminOnly } from '@/lib/auth/auth-context';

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
      coming soon
    </PageWrapper>
  );
}
