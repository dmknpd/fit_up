import { graphql } from '@/lib/graphql/__generated__';

export const SupportTicketDetail_SupportTicket = graphql(`
  fragment SupportTicketDetail_SupportTicket on SupportTicket {
    id
    subject
    description
    topic
    status
    createdAt
    updatedAt
    messages {
      ...SupportTicketMessage_SupportTicketMessage
    }
  }
`);

export const MySupportTicketDetailQuery = graphql(`
  query MySupportTicketDetail($id: ID!) {
    mySupportTicket(id: $id) {
      ...SupportTicketDetail_SupportTicket
    }
  }
`);

export const SupportTicketDetailQuery = graphql(`
  query SupportTicketDetail($id: ID!) {
    supportTicket(id: $id) {
      ...SupportTicketDetail_SupportTicket
    }
  }
`);

export const CloseMySupportTicketMutation = graphql(`
  mutation CloseMySupportTicket($id: ID!) {
    closeMySupportTicket(id: $id) {
      ...SupportTicketDetail_SupportTicket
    }
  }
`);
