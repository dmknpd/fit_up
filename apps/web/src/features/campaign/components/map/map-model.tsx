'use client';

import { MAP_PLANE_SIZE } from './map.constants';
import type { MapPoint } from './placement/placement';
import { useMapPointerHandlers } from './placement/use-map-pointer-handlers';

interface MapModelProps {
  picking?: boolean;
  onPick?: (point: MapPoint) => void;
  onPointOver?: (point: MapPoint | null) => void;
}

export const MapModel = ({
  picking = false,
  onPick,
  onPointOver,
}: MapModelProps) => {
  const pointerHandlers = useMapPointerHandlers({
    enabled: picking,
    onPick,
    onPointOver,
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} {...pointerHandlers}>
      <planeGeometry args={[MAP_PLANE_SIZE, MAP_PLANE_SIZE]} />
      <meshStandardMaterial color="#5eaa8b" side={2} />
    </mesh>
  );
};
