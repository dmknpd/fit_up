'use client';

import { useCursor } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import { useState } from 'react';

const MARKER_RADIUS = 0.1;
const MARKER_HEIGHT = 0.05;

const BASE_COLOR = '#fff';
const HOVERED_COLOR = '#fde68a';
const SELECTED_COLOR = '#fbbf24';

type LocationModelProps = {
  position?: [number, number, number];
  baseColor?: string;
  selected?: boolean;
  onSelect?: () => void;
};

export const LocationModel = ({
  position = [0, 0, 0],
  baseColor = BASE_COLOR,
  selected = false,
  onSelect,
}: LocationModelProps) => {
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);

  const color = selected ? SELECTED_COLOR : hovered ? HOVERED_COLOR : baseColor;

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onSelect?.();
  };

  const handlePointerOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setHovered(true);
  };

  const handlePointerOut = () => setHovered(false);

  return (
    <group position={position}>
      <mesh
        position={[0, MARKER_HEIGHT / 2, 0]}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <cylinderGeometry
          args={[MARKER_RADIUS, MARKER_RADIUS, MARKER_HEIGHT]}
        />
        <meshStandardMaterial
          color={color}
          emissive={selected ? SELECTED_COLOR : '#000000'}
          emissiveIntensity={selected ? 0.7 : 0}
        />
      </mesh>
    </group>
  );
};
