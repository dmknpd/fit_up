const POSITION_PRECISION = 4;

export interface MapPoint {
  x: number;
  z: number;
}

export const roundCoordinate = (value: number) =>
  Number(value.toFixed(POSITION_PRECISION));

export const toMapPoint = (point: MapPoint): MapPoint => ({
  x: roundCoordinate(point.x),
  z: roundCoordinate(point.z),
});
