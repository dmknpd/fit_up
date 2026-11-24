import { graphql } from '@/lib/graphql/__generated__';

export const SupportTicketMessage_SupportTicketMessage = graphql(`
  fragment SupportTicketMessage_SupportTicketMessage on SupportTicketMessage {
    id
    role
    message
    createdAt
  }
`);
