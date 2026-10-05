import type { LucideIcon } from 'lucide-react';
import { Bell, Swords } from 'lucide-react';

import type { NotificationType } from '@/lib/graphql/__generated__/graphql';

export function getNotificationIcon(type: NotificationType): LucideIcon {
  switch (type) {
    case 'quest_completed':
      return Swords;
    default:
      return Bell;
  }
}
