import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import NotificationsPage from '@/features/notification/pages/notifications-page';

export const metadata = pageMetadata(PAGE_METADATA.NOTIFICATIONS);

export default function Page() {
  return <NotificationsPage />;
}
