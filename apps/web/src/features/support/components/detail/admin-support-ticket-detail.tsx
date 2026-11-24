'use client';

import { useSuspenseQuery } from '@apollo/client/react';

import { SupportTicketDetail } from './support-ticket-detail';
import { SupportTicketDetailQuery } from './support-ticket-detail.queries';

interface AdminSupportTicketDetailProps {
  ticketId: string;
}

export function AdminSupportTicketDetail({
  ticketId,
}: AdminSupportTicketDetailProps) {
  const { data } = useSuspenseQuery(SupportTicketDetailQuery, {
    variables: { id: ticketId },
  });

  return <SupportTicketDetail ticket={data.supportTicket} viewer="admin" />;
}
