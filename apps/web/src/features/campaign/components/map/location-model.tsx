'use client';

import { useCursor } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import { useState } from 'react';

const MARKER_RADIUS = 0.1;
const MARKER_HEIGHT = 0.05;

const BASE_COLOR = '#fff';
const HOVERED_COLOR = '#fde68a';
const SELECTED_COLOR = '#fbbf24';
const FLAG_COLOR = '#ef4444';

interface LocationModelProps {
  position?: [number, number, number];
  baseColor?: string;
  selected?: boolean;
  active?: boolean;
  onSelect?: () => void;
}

export const LocationModel = ({
  position = [0, 0, 0],
  baseColor = BASE_COLOR,
  selected = false,
  active = false,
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
    <group
      position={position}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      <mesh position={[0, MARKER_HEIGHT / 2, 0]}>
        <cylinderGeometry
          args={[MARKER_RADIUS, MARKER_RADIUS, MARKER_HEIGHT]}
        />
        <meshStandardMaterial
          color={color}
          emissive={selected ? SELECTED_COLOR : '#000000'}
          emissiveIntensity={selected ? 0.7 : 0}
        />
      </mesh>
      <LocationFlag active={active} />
    </group>
  );
};

const FLAG_POLE_HEIGHT = 0.28;
const FLAG_POLE_RADIUS = 0.008;
const FLAG_WIDTH = 0.16;
const FLAG_HEIGHT = 0.1;
const FLAG_THICKNESS = 0.006;

interface LocationFlagProps {
  active?: boolean;
}

const LocationFlag = ({ active = false }: LocationFlagProps) => {
  if (!active) return null;

  return (
    <group position={[0, MARKER_HEIGHT, 0]}>
      <mesh position={[0, FLAG_POLE_HEIGHT / 2, 0]}>
        <cylinderGeometry
          args={[FLAG_POLE_RADIUS, FLAG_POLE_RADIUS, FLAG_POLE_HEIGHT]}
        />
        <meshStandardMaterial color={FLAG_COLOR} />
      </mesh>
      <mesh position={[FLAG_WIDTH / 2, FLAG_POLE_HEIGHT - FLAG_HEIGHT / 2, 0]}>
        <boxGeometry args={[FLAG_WIDTH, FLAG_HEIGHT, FLAG_THICKNESS]} />
        <meshStandardMaterial
          color={FLAG_COLOR}
          emissive={FLAG_COLOR}
          emissiveIntensity={0.35}
        />
      </mesh>
    </group>
  );
};
