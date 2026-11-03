import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';

import { Map } from '@/features/campaign/components/map/map';

export default function CampaignPage() {
  return (
    <PageWrapper pageMetadata={PAGE_METADATA.CAMPAIGNS}>
      <Map />
    </PageWrapper>
  );
}
