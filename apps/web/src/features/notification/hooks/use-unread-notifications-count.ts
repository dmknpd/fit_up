'use client';

import { useQuery } from '@apollo/client/react';
import { MyUnreadNotificationsCountQuery } from '../components/unread-notifications-count.queries';

export function useUnreadNotificationsCount() {
  const { data, loading } = useQuery(MyUnreadNotificationsCountQuery, {
    fetchPolicy: 'cache-first',
  });

  return {
    count: data?.myUnreadNotificationsCount ?? 0,
    loading,
  };
}
