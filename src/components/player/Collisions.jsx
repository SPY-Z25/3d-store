import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { getStaticSolids } from '../../utils/collision';

// Half-height so each collider spans 0 to 4.6 m, the full shop shell height.
const HALF_HEIGHT = 2.3;

// Registers fixed Rapier bodies for every static solid, so the physics world
// matches the analytic solids used for movement. Rapier collider transforms
// use the same centre and rotation as the solid list.
export default function Collisions() {
  const solids = getStaticSolids();

  return (
    <>
      {solids.map((s) => (
        <RigidBody
          key={s.id}
          type="fixed"
          colliders={false}
          position={[s.cx, 0, s.cz]}
          rotation={[0, s.angle, 0]}
        >
          <CuboidCollider args={[s.hx, HALF_HEIGHT, s.hz]} position={[0, HALF_HEIGHT, 0]} />
        </RigidBody>
      ))}
    </>
  );
}