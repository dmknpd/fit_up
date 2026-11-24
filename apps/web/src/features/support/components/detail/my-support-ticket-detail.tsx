'use client';

import { useSuspenseQuery } from '@apollo/client/react';

import { SupportTicketDetail } from './support-ticket-detail';
import { MySupportTicketDetailQuery } from './support-ticket-detail.queries';

interface MySupportTicketDetailProps {
  ticketId: string;
}

export function MySupportTicketDetail({
  ticketId,
}: MySupportTicketDetailProps) {
  const { data } = useSuspenseQuery(MySupportTicketDetailQuery, {
    variables: { id: ticketId },
  });

  return <SupportTicketDetail ticket={data.mySupportTicket} viewer="user" />;
}
