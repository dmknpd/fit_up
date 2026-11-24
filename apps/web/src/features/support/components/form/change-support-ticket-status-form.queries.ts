import { graphql } from '@/lib/graphql/__generated__';

export const ChangeSupportTicketStatusMutation = graphql(`
  mutation ChangeSupportTicketStatus($input: ChangeSupportTicketStatusInput!) {
    changeSupportTicketStatus(input: $input) {
      ...SupportTicketDetail_SupportTicket
    }
  }
`);
