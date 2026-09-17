import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { requireProfile } from '@/lib/auth/guards';
import {
  DashboardContent,
  DashboardContentSkeleton,
} from '../components/dashboard-content';
import {
  DashboardQuery,
  DASHBOARD_SESSIONS_LIMIT,
} from '../components/dashboard.queries';

export default async function DashboardPage() {
  const profile = await requireProfile();

  return (
    <PageWrapper
      title="Dashboard"
      description={`Welcome back, ${profile.username}`}
    >
      <PreloadQuery
        query={DashboardQuery}
        variables={{ sessionsLimit: DASHBOARD_SESSIONS_LIMIT }}
      >
        <Suspense fallback={<DashboardContentSkeleton />}>
          <DashboardContent />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
