import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import CampaignPage from '@/features/campaign/pages/campaign-page';

export const metadata = pageMetadata(PAGE_METADATA.CAMPAIGNS);

export default async function Page() {
  return <CampaignPage />;
}
