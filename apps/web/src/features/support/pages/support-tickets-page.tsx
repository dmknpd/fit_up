import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';

import { SupportMenu } from '../components/support-menu';

export default function SupportTicketsPage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.SUPPORT_TICKETS}
      actions={<SupportMenu />}
    >
      Coming soon
    </PageWrapper>
  );
}
