'use client';

import { useNotificationsRealtime } from '../hooks/use-notifications-realtime';

export function NotificationsRealtimeProvider({ userId }: { userId: string }) {
  useNotificationsRealtime(userId);

  return null;
}
