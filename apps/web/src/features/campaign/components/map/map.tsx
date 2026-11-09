'use client';

import { useQuery, useSuspenseQuery } from '@apollo/client/react';
import { Canvas } from '@react-three/fiber';

import { Spinner } from '@/components/ui/spinner';
import { ActiveExpeditionQuery } from '../expedition/expedition.queries';
import { LocationInfoPanel } from '../location/location-info-panel';
import { useLocationSelectionStore } from '../location/location-selection.store';
import { MapScene } from './map-scene';
import { GetLocationsQuery } from './map.queries';
import { PlacementOverlay } from './placement/placement-overlay';

export const Map = () => {
  const { data } = useSuspenseQuery(GetLocationsQuery);
  const { data: expeditionData } = useQuery(ActiveExpeditionQuery);
  const selectedLocationId = useLocationSelectionStore(
    (state) => state.selectedLocationId,
  );
  const selectLocation = useLocationSelectionStore((state) => state.select);

  const activeExpedition = expeditionData?.activeExpedition ?? null;

  const selectedLocation =
    data.locations.find((location) => location.id === selectedLocationId) ??
    null;

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden rounded-lg border bg-muted">
      <Canvas camera={{ position: [3, 2.5, 3], fov: 45 }} dpr={[1, 2]}>
        <MapScene
          locations={data.locations}
          selectedLocationId={selectedLocationId}
          activeLocationId={activeExpedition?.locationId ?? null}
          onSelectLocation={selectLocation}
        />
      </Canvas>
      <PlacementOverlay />
      {selectedLocation && (
        <LocationInfoPanel
          location={selectedLocation}
          activeExpedition={activeExpedition}
          onClose={() => selectLocation(null)}
        />
      )}
    </div>
  );
};

export const MapLoader = () => (
  <div className="flex min-h-80 flex-1 items-center justify-center rounded-lg border bg-muted">
    <Spinner className="size-24 text-secondary" />
  </div>
);
