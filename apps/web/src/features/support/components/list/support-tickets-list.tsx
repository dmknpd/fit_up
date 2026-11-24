'use client';

import { startTransition, useState } from 'react';
import { useSuspenseQuery } from '@apollo/client/react';

import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { Pagination } from '@/components/molecules/Pagination';
import { ROUTES } from '@/lib/routes';
import { SupportTicketListItem } from './support-ticket-list-item';
import {
  SUPPORT_TICKETS_PAGE_SIZE,
  SupportTicketsQuery,
} from './support-ticket.queries';

export const SupportTicketsList = () => {
  const [page, setPage] = useState(1);
  const { data } = useSuspenseQuery(SupportTicketsQuery, {
    variables: { page, limit: SUPPORT_TICKETS_PAGE_SIZE },
  });
  const { items, pagination } = data.supportTickets;

  if (items.length === 0) {
    return <EmptyBanner title="No support tickets yet." />;
  }

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex list-none flex-col gap-3">
        {items.map((ticket) => (
          <SupportTicketListItem
            key={ticket.id}
            ticket={ticket}
            href={ROUTES.SUPPORT_TICKET_ADMIN(ticket.id)}
          />
        ))}
      </ul>

      <Pagination
        page={page}
        totalPages={pagination.totalPages}
        onPageChange={(nextPage) => {
          startTransition(() => setPage(nextPage));
        }}
      />
    </div>
  );
};
