import { getBoxGeometry } from '../../utils/geometry';
import { getMaterial } from '../../utils/materials';

const SHELF_YS = [0.04, 0.88, 1.72];

// Fixed carton layout per shelf, so the output is deterministic and the
// boxes never overlap.
const CARTONS = [
  [
    { x: -0.62, cw: 0.5, ch: 0.42 },
    { x: 0.0, cw: 0.56, ch: 0.5 },
    { x: 0.62, cw: 0.44, ch: 0.36 },
  ],
  [
    { x: -0.5, cw: 0.6, ch: 0.46 },
    { x: 0.55, cw: 0.5, ch: 0.5 },
  ],
  [
    { x: -0.7, cw: 0.45, ch: 0.38 },
    { x: 0.0, cw: 0.7, ch: 0.42 },
  ],
];

// A storage unit built in local space. Its open face points +Z, and the
// group's rotation turns it toward the room.
export default function StorageShelves({ unit }) {
  const [w, h, d] = unit.size;
  const frame = getMaterial('rackBody');
  const shelf = getMaterial('shelf');
  const carton = getMaterial('cardboard');

  return (
    <group position={unit.position} rotation={[0, unit.rotationY, 0]}>
      {/* Back panel */}
      <mesh
        position={[0, h / 2, -d / 2 + 0.015]}
        geometry={getBoxGeometry(w, h, 0.03)}
        material={frame}
        castShadow
        receiveShadow
      />

      {/* Side uprights */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * (w / 2 - 0.02), h / 2, 0]}
          geometry={getBoxGeometry(0.04, h, d)}
          material={frame}
          castShadow
        />
      ))}

      {/* Top panel */}
      <mesh
        position={[0, h - 0.02, 0]}
        geometry={getBoxGeometry(w, 0.04, d)}
        material={frame}
        castShadow
      />

      {/* Shelves and cartons */}
      {SHELF_YS.map((y, shelfIndex) => (
        <group key={`shelf-${shelfIndex}`}>
          <mesh
            position={[0, y, 0]}
            geometry={getBoxGeometry(w - 0.08, 0.04, d - 0.03)}
            material={shelf}
            castShadow
            receiveShadow
          />
          {CARTONS[shelfIndex].map((c, cartonIndex) => (
            <mesh
              key={`carton-${cartonIndex}`}
              position={[c.x, y + 0.02 + c.ch / 2, 0]}
              geometry={getBoxGeometry(c.cw, c.ch, d - 0.1)}
              material={carton}
              castShadow
            />
          ))}
        </group>
      ))}
    </group>
  );
}