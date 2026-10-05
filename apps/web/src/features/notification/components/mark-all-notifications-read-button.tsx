'use client';

import { useMutation } from '@apollo/client/react';
import { CheckCheck } from 'lucide-react';

import { Button } from '@/components/atoms/Button';
import { toast } from '@/components/ui/toast';
import { graphql } from '@/lib/graphql/__generated__';
import { MyNotificationsQuery } from './list/notification-list.queries';
import { MyUnreadNotificationsCountQuery } from './unread-notifications-count.queries';

const MarkAllNotificationsReadMutation = graphql(`
  mutation MarkAllNotificationsRead {
    markAllNotificationsRead
  }
`);

export function MarkAllNotificationsReadButton() {
  const [markAllNotificationsRead, { loading }] = useMutation(
    MarkAllNotificationsReadMutation,
    {
      refetchQueries: [{ query: MyNotificationsQuery }],
      update: (cache) => {
        cache.updateQuery({ query: MyUnreadNotificationsCountQuery }, (data) =>
          data ? { myUnreadNotificationsCount: 0 } : data,
        );
      },
      onCompleted: ({ markAllNotificationsRead: count }) => {
        toast.success(
          count > 0
            ? `${count} notification${count === 1 ? '' : 's'} marked as read`
            : 'No unread notifications',
        );
      },
      onError: (error) => {
        toast.error('Failed to mark notifications as read', error.message);
      },
    },
  );

  const handleClick = async () => {
    await markAllNotificationsRead();
  };

  return (
    <Button size="sm" isLoading={loading} onClick={handleClick}>
      <CheckCheck />
      Mark all as read
    </Button>
  );
}
