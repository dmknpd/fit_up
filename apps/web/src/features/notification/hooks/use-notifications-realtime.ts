'use client';

import { useCallback, useEffect } from 'react';
import { useApolloClient } from '@apollo/client/react';
import type {
  RealtimeChannel,
  RealtimePostgresInsertPayload,
} from '@supabase/supabase-js';

import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { MarkNotificationAsReadMutation } from '../components/mark-notification-as-read.mutation';
import { MyNotificationsQuery } from '../components/list/notification-list.queries';
import { updateUnreadNotificationsCount } from '../utils/unread-notifications-count-cache';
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
          mutation: MarkNotificationAsReadMutation,
          variables: { id },
          update: (cache) => {
            updateUnreadNotificationsCount(cache, (count) => count - 1);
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
              onAction: () => markAsRead(payload.new.id),
            });

            updateUnreadNotificationsCount(client.cache, (count) => count + 1);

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
