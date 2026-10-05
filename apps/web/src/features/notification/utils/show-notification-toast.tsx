import { toast } from '@/components/ui/toast';
import type { NotificationType } from '@/lib/graphql/__generated__/graphql';
import { getNotificationIcon } from './get-notification-icon';

/**
 * Raw `public.notifications` row as delivered by Supabase Realtime
 */
export type NotificationRow = {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  read_at: string | null;
  created_at: string;
};

interface ShowNotificationToastOptions {
  onClick?: () => void;
}

export function showNotificationToast(
  row: NotificationRow,
  { onClick }: ShowNotificationToastOptions = {},
) {
  const Icon = getNotificationIcon(row.type);

  return toast.add({
    title: (
      <span className="flex items-center gap-2">
        <Icon
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
        <span className="truncate">{row.title}</span>
      </span>
    ),
    description: row.message,
    onClose: onClick,
  });
}
