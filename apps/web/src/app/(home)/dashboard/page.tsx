import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import DashboardPage from '@/features/dashboard/pages/dashboard-page';

export const metadata = pageMetadata(PAGE_METADATA.DASHBOARD);

export default function Page() {
  return <DashboardPage />;
}
