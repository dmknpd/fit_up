import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { PreloadQuery } from '@/lib/apollo/server';
import { AdminOnly } from '@/lib/auth/auth-context';

import { Map, MapLoader } from '@/features/campaign/components/map/map';
import { GetLocationsQuery } from '@/features/campaign/components/map/map.queries';
import { CreateLocationModal } from '@/features/campaign/components/location/modals/create-location-modal';

export default function CampaignPage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.CAMPAIGNS}
      actions={
        <AdminOnly>
          <CreateLocationModal />
        </AdminOnly>
      }
    >
      <PreloadQuery query={GetLocationsQuery}>
        <Suspense fallback={<MapLoader />}>
          <Map />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
