'use client';

import { LocationModel } from './location-model';
import { LOCATION_HIGHLIGHT_COLOR } from './location.constants';

const GHOST_OPACITY = 0.5;

interface GhostLocationModelProps {
  position: [number, number, number];
}

export const GhostLocationModel = ({ position }: GhostLocationModelProps) => (
  <LocationModel
    position={position}
    baseColor={LOCATION_HIGHLIGHT_COLOR}
    opacity={GHOST_OPACITY}
    interactive={false}
  />
);
