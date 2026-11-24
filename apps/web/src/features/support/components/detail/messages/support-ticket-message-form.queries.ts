import { graphql } from '@/lib/graphql/__generated__';

export const ReplyMySupportTicketMutation = graphql(`
  mutation ReplyMySupportTicket($input: ReplySupportTicketInput!) {
    replyMySupportTicket(input: $input) {
      id
      status
      updatedAt
      messages {
        ...SupportTicketMessage_SupportTicketMessage
      }
    }
  }
`);

export const ReplySupportTicketMutation = graphql(`
  mutation ReplySupportTicket($input: ReplySupportTicketInput!) {
    replySupportTicket(input: $input) {
      id
      status
      updatedAt
      messages {
        ...SupportTicketMessage_SupportTicketMessage
      }
    }
  }
`);
