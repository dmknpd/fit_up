import type { LucideIcon } from 'lucide-react';
import {
  Bell,
  Coins,
  Dumbbell,
  CircleQuestionMark,
  Swords,
} from 'lucide-react';

import type { NotificationType } from '@/lib/graphql/__generated__/graphql';

export function getNotificationIcon(type: NotificationType): LucideIcon {
  switch (type) {
    case 'quest_completed':
      return Swords;
    case 'workout_session_completed':
      return Dumbbell;
    case 'coin_deposit':
    case 'coin_refund':
    case 'coin_adjustment':
    case 'coin_spend':
    case 'coin_reward':
      return Coins;
    case 'support_ticket_reply':
      return CircleQuestionMark;
    default:
      return Bell;
  }
}
