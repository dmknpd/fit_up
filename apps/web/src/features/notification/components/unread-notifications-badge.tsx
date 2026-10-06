'use client';

import { cn } from '@/lib/utils';
import { useUnreadNotificationsCount } from '../hooks/use-unread-notifications-count';

const MAX_DISPLAYED_COUNT = 99;

export function UnreadNotificationsBadge({
  className,
}: {
  className?: string;
}) {
  const { count } = useUnreadNotificationsCount();

  if (count <= 0) return null;

  return (
    <span
      className={cn(
        'pointer-events-none absolute -top-1 -right-1 z-10 flex h-4 w-4 items-center justify-center rounded-full bg-primary px-1 text-xs leading-none font-semibold text-white tabular-nums group-data-[collapsible=icon]:right-0',
        className,
      )}
      aria-label={`${count} unread notification${count === 1 ? '' : 's'}`}
    >
      {count > MAX_DISPLAYED_COUNT ? '99+' : count}
    </span>
  );
}
