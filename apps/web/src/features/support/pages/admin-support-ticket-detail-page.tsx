import { Suspense } from 'react';

import { BackButton } from '@/components/atoms/BackButton';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { PreloadQuery } from '@/lib/apollo/server';

import { AdminSupportTicketDetail } from '../components/detail/admin-support-ticket-detail';
import { SupportTicketDetailSkeleton } from '../components/detail/support-ticket-detail';
import { SupportTicketDetailQuery } from '../components/detail/support-ticket-detail.queries';

export default function AdminSupportTicketDetailPage({
  ticketId,
}: {
  ticketId: string;
}) {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.SUPPORT_TICKET}
      actions={<BackButton />}
    >
      <PreloadQuery
        query={SupportTicketDetailQuery}
        variables={{ id: ticketId }}
      >
        <Suspense fallback={<SupportTicketDetailSkeleton />}>
          <AdminSupportTicketDetail ticketId={ticketId} />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
