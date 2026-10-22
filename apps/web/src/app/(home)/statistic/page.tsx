import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import StatisticPage from '@/features/statistic/pages/statistic-page';

export const metadata = pageMetadata(PAGE_METADATA.STATISTIC);

export default function Page() {
  return <StatisticPage />;
}
