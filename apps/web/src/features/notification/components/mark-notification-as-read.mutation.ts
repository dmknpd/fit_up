import { graphql } from '@/lib/graphql/__generated__';

export const MarkNotificationAsReadMutation = graphql(`
  mutation MarkNotificationAsRead($id: String!) {
    markNotificationAsRead(id: $id) {
      id
      readAt
    }
  }
`);
