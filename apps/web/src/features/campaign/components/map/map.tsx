'use client';

import { Canvas } from '@react-three/fiber';

import { MapScene } from './map-scene';

export const Map = () => {
  return (
    <div className="flex flex-1 flex-col overflow-hidden rounded-lg border bg-muted">
      <Canvas camera={{ position: [3, 2.5, 3], fov: 45 }} dpr={[1, 2]}>
        <MapScene />
      </Canvas>
    </div>
  );
};
