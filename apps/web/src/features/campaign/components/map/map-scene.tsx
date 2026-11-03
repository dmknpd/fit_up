'use client';

import { OrbitControls } from '@react-three/drei';

import type { LocationModel_LocationFragment } from '@/lib/graphql/__generated__/graphql';
import { LocationModel } from './location-model';
import { MapModel } from './map-model';

type MapSceneProps = {
  locations: LocationModel_LocationFragment[];
};

export const MapScene = ({ locations }: MapSceneProps) => {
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
        />
      ))}
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableRotate={false}
      />
    </>
  );
};
