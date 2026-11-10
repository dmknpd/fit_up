'use client';

import { useCursor } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import { useState } from 'react';

import {
  LOCATION_BASE_COLOR,
  LOCATION_FLAG_COLOR,
  LOCATION_FLAG_EMISSIVE_INTENSITY,
  LOCATION_FLAG_HEIGHT,
  LOCATION_FLAG_POLE_HEIGHT,
  LOCATION_FLAG_POLE_RADIUS,
  LOCATION_FLAG_THICKNESS,
  LOCATION_FLAG_WIDTH,
  LOCATION_HIGHLIGHT_COLOR,
  LOCATION_MARKER_HEIGHT,
  LOCATION_MARKER_RADIUS,
  LOCATION_SELECTED_COLOR,
  LOCATION_SELECTED_EMISSIVE_INTENSITY,
  LOCATION_UNSELECTED_EMISSIVE_COLOR,
} from './location.constants';

interface LocationModelProps {
  position?: [number, number, number];
  baseColor?: string;
  selected?: boolean;
  active?: boolean;
  interactive?: boolean;
  opacity?: number;
  onSelect?: () => void;
}

export const LocationModel = ({
  position = [0, 0, 0],
  baseColor = LOCATION_BASE_COLOR,
  selected = false,
  active = false,
  interactive = true,
  opacity = 1,
  onSelect,
}: LocationModelProps) => {
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);

  const color = selected
    ? LOCATION_SELECTED_COLOR
    : hovered
      ? LOCATION_HIGHLIGHT_COLOR
      : baseColor;

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onSelect?.();
  };

  const handlePointerOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setHovered(true);
  };

  const handlePointerOut = () => setHovered(false);

  const interactiveHandlers = interactive
    ? {
        onClick: handleClick,
        onPointerOver: handlePointerOver,
        onPointerOut: handlePointerOut,
      }
    : {};

  return (
    <group position={position} {...interactiveHandlers}>
      <mesh position={[0, LOCATION_MARKER_HEIGHT / 2, 0]}>
        <cylinderGeometry
          args={[
            LOCATION_MARKER_RADIUS,
            LOCATION_MARKER_RADIUS,
            LOCATION_MARKER_HEIGHT,
          ]}
        />
        <meshStandardMaterial
          color={color}
          transparent={opacity < 1}
          opacity={opacity}
          emissive={
            selected
              ? LOCATION_SELECTED_COLOR
              : LOCATION_UNSELECTED_EMISSIVE_COLOR
          }
          emissiveIntensity={
            selected ? LOCATION_SELECTED_EMISSIVE_INTENSITY : 0
          }
        />
      </mesh>
      <LocationFlag active={active} />
    </group>
  );
};

interface LocationFlagProps {
  active?: boolean;
}

const LocationFlag = ({ active = false }: LocationFlagProps) => {
  if (!active) return null;

  return (
    <group position={[0, LOCATION_MARKER_HEIGHT, 0]}>
      <mesh position={[0, LOCATION_FLAG_POLE_HEIGHT / 2, 0]}>
        <cylinderGeometry
          args={[
            LOCATION_FLAG_POLE_RADIUS,
            LOCATION_FLAG_POLE_RADIUS,
            LOCATION_FLAG_POLE_HEIGHT,
          ]}
        />
        <meshStandardMaterial color={LOCATION_FLAG_COLOR} />
      </mesh>
      <mesh
        position={[
          LOCATION_FLAG_WIDTH / 2,
          LOCATION_FLAG_POLE_HEIGHT - LOCATION_FLAG_HEIGHT / 2,
          0,
        ]}
      >
        <boxGeometry
          args={[
            LOCATION_FLAG_WIDTH,
            LOCATION_FLAG_HEIGHT,
            LOCATION_FLAG_THICKNESS,
          ]}
        />
        <meshStandardMaterial
          color={LOCATION_FLAG_COLOR}
          emissive={LOCATION_FLAG_COLOR}
          emissiveIntensity={LOCATION_FLAG_EMISSIVE_INTENSITY}
        />
      </mesh>
    </group>
  );
};
