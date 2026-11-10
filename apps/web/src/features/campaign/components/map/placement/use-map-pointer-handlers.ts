'use client';

import type { ThreeEvent } from '@react-three/fiber';
import { useRef } from 'react';

import type { MapPoint } from './placement';

const CLICK_MAX_DRAG_PX = 5;

interface UseMapPointerHandlersProps {
  enabled: boolean;
  onPick?: (point: MapPoint) => void;
  onPointOver?: (point: MapPoint | null) => void;
}

export const useMapPointerHandlers = ({
  enabled,
  onPick,
  onPointOver,
}: UseMapPointerHandlersProps) => {
  const pointerDownAt = useRef<{ x: number; y: number } | null>(null);

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    pointerDownAt.current = {
      x: event.nativeEvent.clientX,
      y: event.nativeEvent.clientY,
    };
  };

  const handlePointerUp = (event: ThreeEvent<PointerEvent>) => {
    const start = pointerDownAt.current;
    pointerDownAt.current = null;

    if (!start) return;

    const dragged = Math.hypot(
      event.nativeEvent.clientX - start.x,
      event.nativeEvent.clientY - start.y,
    );

    // Prevent point selection when rotating the camera
    if (dragged > CLICK_MAX_DRAG_PX) return;

    onPick?.({ x: event.point.x, z: event.point.z });
  };

  const handlePointerMove = (event: ThreeEvent<PointerEvent>) => {
    onPointOver?.({ x: event.point.x, z: event.point.z });
  };

  const handlePointerOut = () => onPointOver?.(null);

  if (!enabled) return {};

  return {
    onPointerDown: handlePointerDown,
    onPointerUp: handlePointerUp,
    onPointerMove: handlePointerMove,
    onPointerOut: handlePointerOut,
  };
};
