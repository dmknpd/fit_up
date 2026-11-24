import { graphql } from '@/lib/graphql/__generated__';

export const SupportTicketForm_SupportTicket = graphql(`
  fragment SupportTicketForm_SupportTicket on SupportTicket {
    id
    subject
    description
    topic
    status
    createdAt
    updatedAt
  }
`);

export const CreateSupportTicketMutation = graphql(`
  mutation CreateSupportTicket($input: CreateSupportTicketInput!) {
    createSupportTicket(input: $input) {
      ...SupportTicketForm_SupportTicket
    }
  }
`);
