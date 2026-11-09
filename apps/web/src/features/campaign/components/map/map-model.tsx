'use client';

import { ExtrudeGeometry, Shape, Vector2 } from 'three';

import {
  MAP_ISLAND_DEPTH,
  MAP_ISLAND_RADIUS,
  MAP_ISLAND_SEGMENTS,
  MAP_ISLAND_COLOR,
  MAP_ISLAND_WAVES,
} from './map.constants';
import type { MapPoint } from './placement/placement';
import { useMapPointerHandlers } from './placement/use-map-pointer-handlers';

const buildIsland = () => {
  const points = Array.from({ length: MAP_ISLAND_SEGMENTS }, (_, index) => {
    const angle = (index / MAP_ISLAND_SEGMENTS) * Math.PI * 2;
    const radius = MAP_ISLAND_WAVES.reduce(
      (sum, wave) =>
        sum + wave.amplitude * Math.sin(wave.order * angle + wave.phase),
      MAP_ISLAND_RADIUS,
    );

    return new Vector2(Math.cos(angle) * radius, Math.sin(angle) * radius);
  });

  return new ExtrudeGeometry(new Shape(points), {
    depth: MAP_ISLAND_DEPTH,
    bevelEnabled: false,
    curveSegments: 1,
  });
};

const islandGeometry = buildIsland();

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
    <mesh
      geometry={islandGeometry}
      position={[0, -MAP_ISLAND_DEPTH, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      {...pointerHandlers}
    >
      <meshStandardMaterial color={MAP_ISLAND_COLOR} />
    </mesh>
  );
};
