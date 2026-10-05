'use client';

import { useCallback, useEffect } from 'react';
import { useApolloClient } from '@apollo/client/react';
import type {
  RealtimeChannel,
  RealtimePostgresInsertPayload,
} from '@supabase/supabase-js';

import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { MarkNotificationReadMutation } from '../components/mark-notification-read.mutation';
import { MyNotificationsQuery } from '../components/list/notification-list.queries';
import { MyUnreadNotificationsCountQuery } from '../components/unread-notifications-count.queries';
import {
  NotificationRow,
  showNotificationToast,
} from '../utils/show-notification-toast';

export function useNotificationsRealtime(userId: string) {
  const client = useApolloClient();

  const markAsRead = useCallback(
    (id: string) => {
      void client
        .mutate({
          mutation: MarkNotificationReadMutation,
          variables: { id },
          refetchQueries: [{ query: MyNotificationsQuery }],
          update: (cache) => {
            cache.updateQuery(
              { query: MyUnreadNotificationsCountQuery },
              (data) =>
                data
                  ? {
                      myUnreadNotificationsCount: Math.max(
                        0,
                        data.myUnreadNotificationsCount - 1,
                      ),
                    }
                  : data,
            );
          },
        })
        .catch((error: unknown) => {
          console.error('[notifications] failed to mark as read', error);
        });
    },
    [client],
  );

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    let channel: RealtimeChannel | null = null;
    let cancelled = false;

    const subscribe = async () => {
      await supabase.realtime.setAuth();

      if (cancelled) return;

      channel = supabase
        .channel(`user:${userId}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'notifications',
            filter: `user_id=eq.${userId}`,
          },
          (payload: RealtimePostgresInsertPayload<NotificationRow>) => {
            showNotificationToast(payload.new, {
              onClick: () => markAsRead(payload.new.id),
            });

            client.cache.updateQuery(
              { query: MyUnreadNotificationsCountQuery },
              (data) =>
                data
                  ? {
                      myUnreadNotificationsCount:
                        data.myUnreadNotificationsCount + 1,
                    }
                  : data,
            );

            void client.refetchQueries({
              include: [MyNotificationsQuery],
            });
          },
        )
        .subscribe((status, error) => {
          console.log('[notifications-realtime] status', status, error);
        });
    };

    void subscribe();

    return () => {
      cancelled = true;
      if (channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, [userId, client, markAsRead]);
}
