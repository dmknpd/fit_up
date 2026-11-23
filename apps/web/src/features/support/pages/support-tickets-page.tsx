import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { PreloadQuery } from '@/lib/apollo/server';

import { SupportTicketListSkeleton } from '../components/list/support-ticket-list-skeleton';
import {
  SUPPORT_TICKETS_PAGE_SIZE,
  SupportTicketsQuery,
} from '../components/list/support-ticket.queries';
import { SupportTicketsList } from '../components/list/support-tickets-list';
import { SupportMenu } from '../components/support-menu';

export default function SupportTicketsPage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.SUPPORT_TICKETS}
      actions={<SupportMenu />}
    >
      <PreloadQuery
        query={SupportTicketsQuery}
        variables={{ page: 1, limit: SUPPORT_TICKETS_PAGE_SIZE }}
      >
        <Suspense fallback={<SupportTicketListSkeleton />}>
          <SupportTicketsList />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
