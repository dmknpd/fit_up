'use client';

import { OrbitControls } from '@react-three/drei';
import { MapModel } from './map-model';

export const MapScene = () => {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={1.5} />
      <MapModel />
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableRotate={false}
      />
    </>
  );
};
