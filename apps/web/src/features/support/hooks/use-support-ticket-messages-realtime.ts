'use client';

import { useEffect } from 'react';
import { useApolloClient } from '@apollo/client/react';
import type {
  RealtimeChannel,
  RealtimePostgresInsertPayload,
} from '@supabase/supabase-js';

import { useUserId } from '@/lib/auth/auth-context';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import {
  MySupportTicketDetailQuery,
  SupportTicketDetailQuery,
} from '../components/detail/support-ticket-detail.queries';

/**
 * Raw `public.support_ticket_messages` row as delivered by Supabase Realtime
 */
type SupportTicketMessageRow = {
  id: string;
  ticket_id: string;
  sender_id: string;
  role: 'user' | 'admin';
  message: string;
  created_at: string;
};

export function useSupportTicketMessagesRealtime(ticketId: string) {
  const client = useApolloClient();
  const currentUserId = useUserId();

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    let channel: RealtimeChannel | null = null;
    let cancelled = false;

    const subscribe = async () => {
      await supabase.realtime.setAuth();

      if (cancelled) return;

      channel = supabase
        .channel(`support-ticket:${ticketId}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'support_ticket_messages',
            filter: `ticket_id=eq.${ticketId}`,
          },
          (payload: RealtimePostgresInsertPayload<SupportTicketMessageRow>) => {
            // The sender already got this message from the mutation result.
            if (payload.new.sender_id === currentUserId) return;

            void client.refetchQueries({
              include: [MySupportTicketDetailQuery, SupportTicketDetailQuery],
            });
          },
        )
        .subscribe((status, error) => {
          console.log(
            '[support-ticket-messages-realtime] status',
            status,
            error,
          );
        });
    };

    void subscribe();

    return () => {
      cancelled = true;
      if (channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, [ticketId, client, currentUserId]);
}
