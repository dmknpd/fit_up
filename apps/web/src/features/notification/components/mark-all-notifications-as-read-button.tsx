'use client';

import { useMutation } from '@apollo/client/react';
import { CheckCheck } from 'lucide-react';

import { Button } from '@/components/atoms/Button';
import { toast } from '@/components/ui/toast';
import { graphql } from '@/lib/graphql/__generated__';
import { updateUnreadNotificationsCount } from '../utils/unread-notifications-count-cache';
import { MyNotificationsQuery } from './list/notification-list.queries';

const MarkAllNotificationsAsReadMutation = graphql(`
  mutation MarkAllNotificationsAsRead {
    markAllNotificationsAsRead
  }
`);

export function MarkAllNotificationsAsReadButton() {
  const [markAllNotificationsAsRead, { loading }] = useMutation(
    MarkAllNotificationsAsReadMutation,
    {
      refetchQueries: [{ query: MyNotificationsQuery }],
      update: (cache) => {
        updateUnreadNotificationsCount(cache, 0);
      },
      onCompleted: ({ markAllNotificationsAsRead: count }) => {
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
    await markAllNotificationsAsRead();
  };

  return (
    <Button size="sm" isLoading={loading} onClick={handleClick}>
      <CheckCheck />
      Mark all as read
    </Button>
  );
}
