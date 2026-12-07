import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { playerRuntime } from '../../store/worldRuntime';
import { getBoxGeometry, getCylinderGeometry, getPlaneGeometry } from '../../utils/geometry';
import { getColorMaterial, getMaterial } from '../../utils/materials';

// Procedural shopping trolley. Its front faces +Z, so the player's body rotation
// matches the direction of travel. Footprint stays close to the player's
// collision radius (0.35 m), so walls and racks stop it at the right place.
const WIRE = getColorMaterial('#c4ccd9', 0.35, 0.75);
const BASKET_FLOOR = getColorMaterial('#9aa5b5', 0.5, 0.6);
const ACCENT = getColorMaterial('#7cf7c6', 0.4, 0.1);
const RUBBER = getMaterial('rubber');
const CHROME = getMaterial('chrome');

const BASKET_Z = 0.08;
const HALF_W = 0.26;
const HALF_L = 0.31;
const WALL_H = 0.5;
const WALL_Y = 0.36 + WALL_H / 2;

const PRODUCT_COLORS = ['#5ec8ff', '#ffd166', '#ff8fab', '#c9a2ff'];
const PRODUCTS = [
  { x: -0.12, y: 0.42, z: 0.0, w: 0.14, h: 0.1, d: 0.1, c: 0 },
  { x: 0.1, y: 0.43, z: 0.02, w: 0.12, h: 0.12, d: 0.12, c: 1 },
  { x: -0.04, y: 0.41, z: 0.22, w: 0.16, h: 0.08, d: 0.1, c: 2 },
  { x: 0.13, y: 0.42, z: -0.12, w: 0.1, h: 0.09, d: 0.1, c: 3 },
];

const WHEEL_RADIUS = 0.04;
const WHEEL_POSITIONS = [
  [-0.24, WHEEL_RADIUS, -0.22],
  [0.24, WHEEL_RADIUS, -0.22],
  [-0.24, WHEEL_RADIUS, 0.36],
  [0.24, WHEEL_RADIUS, 0.36],
];

const wheelGeometry = getCylinderGeometry(WHEEL_RADIUS, WHEEL_RADIUS, 0.03, 12);
const legGeometry = getCylinderGeometry(0.013, 0.013, 0.28, 8);
const postGeometry = getCylinderGeometry(0.013, 0.013, WALL_H + 0.02, 8);

// Soft contact shadow under the trolley. A radial gradient on a plane is far
// cheaper than a real shadow, and it stops the trolley looking like it floats.
let blobMaterial = null;
function getBlobMaterial() {
  if (blobMaterial) return blobMaterial;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.6)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.3)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  blobMaterial = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(canvas),
    transparent: true,
    depthWrite: false,
  });
  return blobMaterial;
}

export default function ShoppingTrolley() {
  const wheelSpin = useRef([]);
  const spin = useRef(0);

  useFrame((_, dt) => {
    // Wheels turn with distance travelled: angle = distance / radius.
    spin.current += (playerRuntime.speed * Math.min(dt, 1 / 30)) / WHEEL_RADIUS;
    for (const wheel of wheelSpin.current) {
      if (wheel) wheel.rotation.x = spin.current;
    }
  });

  return (
    <group>
      {/* Contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0.03]} geometry={getPlaneGeometry(0.8, 1.05)} material={getBlobMaterial()} renderOrder={1} />

      {/* Basket floor */}
      <mesh position={[0, 0.36, BASKET_Z]} geometry={getBoxGeometry(HALF_W * 2, 0.02, HALF_L * 2)} material={BASKET_FLOOR} castShadow receiveShadow />

      {/* Wire side walls: four panels, each with horizontal bars */}
      {[
        { pos: [-HALF_W, WALL_Y, BASKET_Z], size: [0.012, WALL_H, HALF_L * 2] },
        { pos: [HALF_W, WALL_Y, BASKET_Z], size: [0.012, WALL_H, HALF_L * 2] },
        { pos: [0, WALL_Y, BASKET_Z + HALF_L], size: [HALF_W * 2, WALL_H, 0.012] },
        { pos: [0, WALL_Y, BASKET_Z - HALF_L], size: [HALF_W * 2, WALL_H, 0.012] },
      ].map((panel, i) => (
        <group key={`panel-${i}`}>
          <mesh position={panel.pos} geometry={getBoxGeometry(...panel.size)} material={WIRE} castShadow />
          {[0.12, 0.25, 0.38].map((h) => {
            const [px, py, pz] = panel.pos;
            const lx = panel.size[0] > panel.size[2] ? panel.size[0] : 0.012;
            const lz = panel.size[2] > panel.size[0] ? panel.size[2] : 0.012;
            return (
              <mesh
                key={h}
                position={[px, 0.36 + h - 0.0, pz]}
                geometry={getBoxGeometry(lx, 0.008, lz)}
                material={WIRE}
              />
            );
          })}
        </group>
      ))}

      {/* Corner posts */}
      {[
        [-HALF_W, -HALF_L], [HALF_W, -HALF_L], [-HALF_W, HALF_L], [HALF_W, HALF_L],
      ].map(([x, z], i) => (
        <mesh key={`post-${i}`} position={[x, 0.36 + WALL_H / 2, BASKET_Z + z]} geometry={postGeometry} material={CHROME} castShadow />
      ))}

      {/* Accent stripe on the front lip, in the store colour */}
      <mesh position={[0, 0.5, BASKET_Z + HALF_L + 0.008]} geometry={getBoxGeometry(HALF_W * 2 - 0.02, 0.03, 0.006)} material={ACCENT} />

      {/* Lower frame and legs */}
      <mesh position={[0, 0.2, BASKET_Z]} geometry={getBoxGeometry(HALF_W * 2, 0.02, HALF_L * 2 - 0.04)} material={CHROME} castShadow />
      {WHEEL_POSITIONS.map(([x, , z], i) => (
        <mesh key={`leg-${i}`} position={[x, 0.22, z]} geometry={legGeometry} material={CHROME} />
      ))}

      {/* Casters: each wheel sits in its own group so it can spin about its axle */}
      {WHEEL_POSITIONS.map(([x, y, z], i) => (
        <group key={`wheel-${i}`} position={[x, y, z]} ref={(node) => (wheelSpin.current[i] = node)}>
          <mesh rotation={[0, 0, Math.PI / 2]} geometry={wheelGeometry} material={RUBBER} castShadow />
        </group>
      ))}

      {/* Push handle at the back, with grips */}
      {[-HALF_W, HALF_W].map((x) => (
        <mesh key={`upright-${x}`} position={[x, 0.36 + (0.98 - 0.36) / 2, BASKET_Z - HALF_L - 0.02]} geometry={getCylinderGeometry(0.012, 0.012, 0.62, 8)} material={CHROME} castShadow />
      ))}
      <mesh position={[0, 0.98, BASKET_Z - HALF_L - 0.02]} rotation={[0, 0, Math.PI / 2]} geometry={getCylinderGeometry(0.014, 0.014, HALF_W * 2 + 0.1, 10)} material={CHROME} castShadow />
      {[-HALF_W - 0.05, HALF_W + 0.05].map((x) => (
        <mesh key={`grip-${x}`} position={[x, 0.98, BASKET_Z - HALF_L - 0.02]} rotation={[0, 0, Math.PI / 2]} geometry={getCylinderGeometry(0.022, 0.022, 0.08, 10)} material={RUBBER} castShadow />
      ))}

      {/* A few products in the basket, so it reads as shopping */}
      {PRODUCTS.map((p, i) => (
        <mesh key={`product-${i}`} position={[p.x, p.y, BASKET_Z + p.z]} geometry={getBoxGeometry(p.w, p.h, p.d)} material={getColorMaterial(PRODUCT_COLORS[p.c], 0.45, 0.05)} castShadow />
      ))}
    </group>
  );
}
