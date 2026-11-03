'use client';

const MARKER_RADIUS = 0.1;
const MARKER_HEIGHT = 0.05;

type LocationModelProps = {
  position?: [number, number, number];
  color?: string;
};

export const LocationModel = ({
  position = [0, 0, 0],
  color = '#fff',
}: LocationModelProps) => {
  return (
    <group position={position}>
      <mesh position={[0, MARKER_HEIGHT / 2, 0]}>
        <cylinderGeometry
          args={[MARKER_RADIUS, MARKER_RADIUS, MARKER_HEIGHT]}
        />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
};
