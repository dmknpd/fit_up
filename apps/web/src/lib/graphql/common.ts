import { graphql } from '@/lib/graphql/__generated__';

export const Pagination = graphql(`
  fragment Pagination on Pagination {
    page
    limit
    totalCount
    totalPages
  }
`);
