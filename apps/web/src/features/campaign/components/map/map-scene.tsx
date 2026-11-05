'use client';

import { OrbitControls } from '@react-three/drei';

import type { LocationModel_LocationFragment } from '@/lib/graphql/__generated__/graphql';
import { LocationModel } from './location-model';
import { MapModel } from './map-model';

interface MapSceneProps {
  locations: LocationModel_LocationFragment[];
  selectedLocationId: string | null;
  activeLocationId: string | null;
  onSelectLocation: (id: string | null) => void;
}

export const MapScene = ({
  locations,
  selectedLocationId,
  activeLocationId,
  onSelectLocation,
}: MapSceneProps) => {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={1.5} />
      <MapModel />
      {locations.map((location) => (
        <LocationModel
          key={location.id}
          position={[
            location.positionX,
            location.positionY,
            location.positionZ,
          ]}
          selected={location.id === selectedLocationId}
          active={location.id === activeLocationId}
          onSelect={() => onSelectLocation(location.id)}
        />
      ))}
      <OrbitControls enablePan={false} enableZoom={false} />
    </>
  );
};
