import { Suspense } from 'react';
import { PlusIcon } from 'lucide-react';

import { NavLink } from '@/components/atoms/NavLink';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { PreloadQuery } from '@/lib/apollo/server';
import { ROUTES } from '@/lib/routes';

import { MySupportTicketList } from '../components/list/my-support-ticket-list';
import { SupportTicketListSkeleton } from '../components/list/support-ticket-list-skeleton';
import {
  MySupportTicketsQuery,
  SUPPORT_TICKETS_PAGE_SIZE,
} from '../components/list/support-ticket.queries';
import { SupportMenu } from '../components/support-menu';

export default function SupportPage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.SUPPORT}
      actions={
        <>
          <NavLink href={ROUTES.SUPPORT_CREATE} asButton>
            <PlusIcon />
            Open Ticket
          </NavLink>
          <SupportMenu />
        </>
      }
    >
      <PreloadQuery
        query={MySupportTicketsQuery}
        variables={{ page: 1, limit: SUPPORT_TICKETS_PAGE_SIZE }}
      >
        <Suspense fallback={<SupportTicketListSkeleton />}>
          <MySupportTicketList />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
