import { Suspense } from 'react';

import { BackButton } from '@/components/atoms/BackButton';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { PreloadQuery } from '@/lib/apollo/server';

import { MySupportTicketDetail } from '../components/detail/my-support-ticket-detail';
import { SupportTicketDetailSkeleton } from '../components/detail/support-ticket-detail';
import { MySupportTicketDetailQuery } from '../components/detail/support-ticket-detail.queries';

export default function SupportTicketDetailPage({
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
        query={MySupportTicketDetailQuery}
        variables={{ id: ticketId }}
      >
        <Suspense fallback={<SupportTicketDetailSkeleton />}>
          <MySupportTicketDetail ticketId={ticketId} />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
