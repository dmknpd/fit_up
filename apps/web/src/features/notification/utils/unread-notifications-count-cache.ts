import type { ApolloCache } from '@apollo/client';

import { MyUnreadNotificationsCountQuery } from '../components/unread-notifications-count.queries';

export type UnreadCountUpdate = number | ((current: number) => number);

export function updateUnreadNotificationsCount(
  cache: ApolloCache,
  update: UnreadCountUpdate,
) {
  cache.updateQuery({ query: MyUnreadNotificationsCountQuery }, (cached) => {
    if (!cached) return cached;

    const next =
      typeof update === 'function'
        ? update(cached.myUnreadNotificationsCount)
        : update;

    return { myUnreadNotificationsCount: Math.max(0, next) };
  });
}
