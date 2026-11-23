import { BackButton } from '@/components/atoms/BackButton';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';

export default function CreateSupportTicketPage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.SUPPORT_CREATE}
      actions={<BackButton />}
    >
      Coming soon
    </PageWrapper>
  );
}
