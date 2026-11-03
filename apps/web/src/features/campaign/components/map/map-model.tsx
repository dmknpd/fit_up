'use client';

export const MapModel = () => {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[4, 4]} />
      <meshStandardMaterial color="#5eaa8b" side={2} />
    </mesh>
  );
};
