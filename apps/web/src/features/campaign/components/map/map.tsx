'use client';

import { useSuspenseQuery } from '@apollo/client/react';
import { Canvas } from '@react-three/fiber';

import { Spinner } from '@/components/ui/spinner';
import { MapScene } from './map-scene';
import { GetLocationsQuery } from './map.queries';

export const Map = () => {
  const { data } = useSuspenseQuery(GetLocationsQuery);

  return (
    <div className="flex flex-1 flex-col overflow-hidden rounded-lg border bg-muted">
      <Canvas camera={{ position: [3, 2.5, 3], fov: 45 }} dpr={[1, 2]}>
        <MapScene locations={data.locations} />
      </Canvas>
    </div>
  );
};

export const MapLoader = () => (
  <div className="flex min-h-80 flex-1 items-center justify-center rounded-lg border bg-muted">
    <Spinner className="size-24 text-secondary" />
  </div>
);
