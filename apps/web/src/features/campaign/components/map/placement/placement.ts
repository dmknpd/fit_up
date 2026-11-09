import { MAP_PLANE_SIZE } from '../map.constants';
import { LOCATION_MARKER_RADIUS } from '../location/location.constants';

const POSITION_PRECISION = 4;

export const MAP_PLANE_LIMIT = MAP_PLANE_SIZE / 2 - LOCATION_MARKER_RADIUS;

export interface MapPoint {
  x: number;
  z: number;
}

export const clampToPlane = (value: number) =>
  Math.min(MAP_PLANE_LIMIT, Math.max(-MAP_PLANE_LIMIT, value));

export const roundCoordinate = (value: number) =>
  Number(value.toFixed(POSITION_PRECISION));

export const toMapPoint = (point: MapPoint): MapPoint => ({
  x: roundCoordinate(clampToPlane(point.x)),
  z: roundCoordinate(clampToPlane(point.z)),
});
