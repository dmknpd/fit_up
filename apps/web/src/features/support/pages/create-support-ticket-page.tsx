import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { FormCard } from '@/components/molecules/FormCard';
import { BackButton } from '@/components/atoms/BackButton';
import { CreateSupportTicketForm } from '../components/form/create-support-ticket-form';

export default function CreateSupportTicketPage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.SUPPORT_CREATE}
      actions={<BackButton />}
    >
      <FormCard>
        <CreateSupportTicketForm />
      </FormCard>
    </PageWrapper>
  );
}
