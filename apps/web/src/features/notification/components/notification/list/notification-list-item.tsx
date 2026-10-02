'use client';

import type { LucideIcon } from 'lucide-react';
import { Swords } from 'lucide-react';

import { Card } from '@/components/ui/card';
import type {
  NotificationListItem_NotificationFragment,
  NotificationType,
} from '@/lib/graphql/__generated__/graphql';
import { cn, formatDateTime } from '@/lib/utils';

const notificationTypeConfig = {
  quest_completed: { icon: Swords },
} satisfies Record<NotificationType, { icon: LucideIcon }>;

interface NotificationListItemProps {
  notification: NotificationListItem_NotificationFragment;
}

export function NotificationListItem({
  notification,
}: NotificationListItemProps) {
  const { type, title, message, readAt, createdAt } = notification;
  const { icon: Icon } = notificationTypeConfig[type];
  const isUnread = !readAt;

  return (
    <li>
      <Card className="gap-0 py-0">
        <div className="flex items-start gap-3 px-(--card-spacing) py-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Icon className="size-4" aria-hidden />
          </span>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span
              className={cn(
                'truncate',
                isUnread ? 'font-medium text-foreground' : 'text-foreground/80',
              )}
            >
              {title}
            </span>
            <span className="line-clamp-2 text-sm text-muted-foreground">
              {message}
            </span>
            <span className="text-xs text-muted-foreground">
              {formatDateTime(createdAt)}
            </span>
          </div>

          {isUnread && (
            <>
              <span
                className="mt-1.5 size-2 shrink-0 rounded-full bg-primary"
                aria-hidden
              />
              <span className="sr-only">Unread</span>
            </>
          )}
        </div>
      </Card>
    </li>
  );
}
