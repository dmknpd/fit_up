'use client';

import { useSuspenseQuery } from '@apollo/client/react';

import { useSupportTicketMessagesRealtime } from '../../hooks/use-support-ticket-messages-realtime';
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

  useSupportTicketMessagesRealtime(ticketId);

  return <SupportTicketDetail ticket={data.supportTicket} viewer="admin" />;
}
