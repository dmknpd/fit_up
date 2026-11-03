'use client';

type LocationModelProps = {
  position?: [number, number, number];
  color?: string;
};

export const LocationModel = ({
  position = [0, 0, 0],
  color = '#fff',
}: LocationModelProps) => {
  return (
    <mesh position={position}>
      <cylinderGeometry args={[0.1, 0.1, 0.1]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
};
