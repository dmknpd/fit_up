import { graphql } from '@/lib/graphql/__generated__';

export const MyUnreadNotificationsCountQuery = graphql(`
  query MyUnreadNotificationsCount {
    myUnreadNotificationsCount
  }
`);
