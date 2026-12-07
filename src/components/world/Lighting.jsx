import useIsMobile from '../../hooks/useIsMobile';

// Warm 3000K-style interior: four ceiling point lights spread along the hall, a
// cool-neutral sun for the exterior, and a soft hemisphere fill. Only the sun
// casts shadows. Its map is 1024px on phones and 2048px on desktops.
const INTERIOR_LIGHTS = [
  [-3.2, 3.9, -6],
  [3.2, 3.9, -6],
  [-3.2, 3.9, 6],
  [3.2, 3.9, 6],
];

export default function Lighting() {
  const isMobile = useIsMobile();
  const mapSize = isMobile ? 1024 : 2048;

  return (
    <>
      <hemisphereLight args={['#dfe6f5', '#1a1510', 0.35]} />
      <ambientLight intensity={0.12} />

      <directionalLight
        position={[-9, 14, 11]}
        intensity={1.1}
        color="#ffe6c8"
        castShadow
        shadow-mapSize-width={mapSize}
        shadow-mapSize-height={mapSize}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-camera-near={1}
        shadow-camera-far={60}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />

      {INTERIOR_LIGHTS.map((position, i) => (
        <pointLight key={i} position={position} intensity={20} distance={16} decay={2} color="#ffd9a8" />
      ))}
    </>
  );
}
