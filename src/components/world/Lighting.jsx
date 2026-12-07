// One shadow-casting sun for the exterior, a soft fill, and four ceiling
// point lights for the interior. Only the sun casts shadows, which keeps
// the cost low enough for mid-range Android GPUs.
const INTERIOR_LIGHTS = [
  [-3.2, 3.9, -4.5],
  [3.2, 3.9, -4.5],
  [-3.2, 3.9, 3.5],
  [3.2, 3.9, 3.5],
];

export default function Lighting() {
  return (
    <>
      <hemisphereLight args={['#c9d8ff', '#15131a', 0.45]} />
      <ambientLight intensity={0.18} />

      <directionalLight
        position={[-9, 14, 11]}
        intensity={1.2}
        color="#ffe2c4"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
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
          intensity={22}
          distance={16}
          decay={2}
          color="#fff4e6"
        />
      ))}
    </>
  );
}