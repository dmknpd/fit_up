'use client';

import { OrbitControls } from '@react-three/drei';
import { useState } from 'react';

import type { LocationModel_LocationFragment } from '@/lib/graphql/__generated__/graphql';
import { useLocationEditorStore } from '../location/location-editor.store';
import { GhostLocationModel } from './location/ghost-location-model';
import { LocationModel } from './location/location-model';
import { MapModel } from './map-model';
import { toMapPoint, type MapPoint } from './placement/placement';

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
  const isPicking = useLocationEditorStore((state) => state.isPicking);
  const draft = useLocationEditorStore((state) => state.draft);
  const applyPick = useLocationEditorStore((state) => state.applyPick);

  const [hoverPoint, setHoverPoint] = useState<MapPoint | null>(null);

  const draftHeight = draft?.positionY ?? 0;

  const ghostPosition: [number, number, number] | null =
    isPicking && hoverPoint ? [hoverPoint.x, draftHeight, hoverPoint.z] : null;

  const handlePointOver = (point: MapPoint | null) =>
    setHoverPoint(point ? toMapPoint(point) : null);

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={1.5} />
      <MapModel
        picking={isPicking}
        onPick={(point) => applyPick(toMapPoint(point))}
        onPointOver={handlePointOver}
      />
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
          interactive={!isPicking}
          onSelect={() => onSelectLocation(location.id)}
        />
      ))}
      {ghostPosition && <GhostLocationModel position={ghostPosition} />}
      <OrbitControls enablePan={false} enableZoom={false} />
    </>
  );
};
