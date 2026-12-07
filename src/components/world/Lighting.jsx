import useIsMobile from '../../hooks/useIsMobile';

// Interior ceiling lights. Each one is a warm point light.
const INTERIOR_LIGHTS = [
  [-3.2, 3.9, -4.5],
  [3.2, 3.9, -4.5],
  [-3.2, 3.9, 3.5],
  [3.2, 3.9, 3.5],
];

// One shadow-casting sun for the exterior, a soft fill, and four interior
// point lights. The procedural environment map (set in GameWorld) supplies
// most of the reflections and bounce light. Only the sun casts shadows.
export default function Lighting() {
  const isMobile = useIsMobile();
  const shadowSize = isMobile ? 1024 : 2048;

  return (
    <>
      <hemisphereLight args={['#dfe9ff', '#2a2622', 0.7]} />
      <ambientLight intensity={0.3} />

      <directionalLight
        position={[-9, 14, 11]}
        intensity={1.6}
        color="#ffe6cc"
        castShadow
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
        shadow-camera-near={1}
        shadow-camera-far={50}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />

      {INTERIOR_LIGHTS.map((position, i) => (
        <pointLight
          key={i}
          position={position}
          intensity={32}
          distance={18}
          decay={2}
          color="#fff1dc"
        />
      ))}
    </>
  );
}
