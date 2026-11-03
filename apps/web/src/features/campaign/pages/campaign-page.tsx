import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';

import { Map } from '@/features/campaign/components/map/map';
import { CreateLocationModal } from '@/features/campaign/components/location/modals/create-location-modal';

export default function CampaignPage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.CAMPAIGNS}
      actions={<CreateLocationModal />}
    >
      <Map />
    </PageWrapper>
  );
}
