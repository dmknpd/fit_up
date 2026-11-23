import { graphql } from '@/lib/graphql/__generated__';

export const SUPPORT_TICKETS_PAGE_SIZE = 12;

export const SupportTicketListItem_SupportTicket = graphql(`
  fragment SupportTicketListItem_SupportTicket on SupportTicket {
    id
    subject
    topic
    status
    createdAt
    updatedAt
  }
`);

export const MySupportTicketsQuery = graphql(`
  query MySupportTickets($page: Int, $limit: Int) {
    mySupportTickets(page: $page, limit: $limit) {
      items {
        ...SupportTicketListItem_SupportTicket
      }
      pagination {
        ...Pagination
      }
    }
  }
`);

export const SupportTicketsQuery = graphql(`
  query SupportTickets($page: Int, $limit: Int) {
    supportTickets(page: $page, limit: $limit) {
      items {
        ...SupportTicketListItem_SupportTicket
      }
      pagination {
        ...Pagination
      }
    }
  }
`);
