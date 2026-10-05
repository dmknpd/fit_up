import { graphql } from '@/lib/graphql/__generated__';

export const NOTIFICATIONS_PAGE_SIZE = 12;

export const NotificationListItem_Notification = graphql(`
  fragment NotificationListItem_Notification on Notification {
    id
    type
    title
    message
    readAt
    createdAt
  }
`);

export const MyNotificationsQuery = graphql(`
  query MyNotifications($page: Int, $limit: Int) {
    myNotifications(page: $page, limit: $limit) {
      items {
        ...NotificationListItem_Notification
      }
      pagination {
        ...Pagination
      }
    }
  }
`);
