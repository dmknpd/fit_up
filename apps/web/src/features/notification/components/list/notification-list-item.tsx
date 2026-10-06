'use client';

import { useEffect, useRef } from 'react';

import { LocalDateTime } from '@/components/atoms/LocalDateTime';
import { Card } from '@/components/ui/card';
import type { ObserveNotificationOnView } from '@/features/notification/hooks/use-mark-notifications-read-observer';
import { getNotificationIcon } from '@/features/notification/utils/get-notification-icon';
import type { NotificationListItem_NotificationFragment } from '@/lib/graphql/__generated__/graphql';
import { cn } from '@/lib/utils';

interface NotificationListItemProps {
  notification: NotificationListItem_NotificationFragment;
  observe?: ObserveNotificationOnView;
}

export function NotificationListItem({
  notification,
  observe,
}: NotificationListItemProps) {
  const { id, type, title, message, readAt, createdAt } = notification;
  const Icon = getNotificationIcon(type);
  const isUnread = !readAt;
  const itemRef = useRef<HTMLLIElement | null>(null);

  useEffect(() => {
    const node = itemRef.current;

    if (!observe || !node || !isUnread) {
      return;
    }

    return observe(id, node);
  }, [observe, id, isUnread]);

  return (
    <li ref={itemRef}>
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
            <LocalDateTime
              value={createdAt}
              className="text-xs text-muted-foreground"
            />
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
