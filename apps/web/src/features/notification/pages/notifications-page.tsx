import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { PreloadQuery } from '@/lib/apollo/server';
import {
  NotificationList,
  NotificationListSkeleton,
} from '../components/list/notification-list';
import {
  MyNotificationsQuery,
  NOTIFICATIONS_PAGE_SIZE,
} from '../components/list/notification-list.queries';
import { MarkAllNotificationsAsReadButton } from '../components/mark-all-notifications-as-read-button';

export default function NotificationsPage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.NOTIFICATIONS}
      actions={<MarkAllNotificationsAsReadButton />}
    >
      <PreloadQuery
        query={MyNotificationsQuery}
        variables={{ page: 1, limit: NOTIFICATIONS_PAGE_SIZE }}
      >
        <Suspense fallback={<NotificationListSkeleton />}>
          <NotificationList />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
