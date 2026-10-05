import { graphql } from '@/lib/graphql/__generated__';

export const MarkNotificationReadMutation = graphql(`
  mutation MarkNotificationRead($id: String!) {
    markNotificationRead(id: $id) {
      id
      readAt
    }
  }
`);
