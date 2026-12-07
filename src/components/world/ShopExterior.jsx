import { Sky } from '@react-three/drei';
import { SHOP } from '../../config/shopConfig';
import { getGlassMaterial, getMaterial } from '../../utils/materials';
import { getCylinderGeometry, getPlaneGeometry, getSphereGeometry } from '../../utils/geometry';
import Block from './Block';
import EntranceDoor from './EntranceDoor';
import Signboard from './Signboard';

const { width, depth, height, wallThickness: t } = SHOP.exterior;
const HW = width / 2; // 7
const HD = depth / 2; // half the footprint depth
const DOOR_HALF = SHOP.door.width / 2; // 1.3
const STOREFRONT_TOP = SHOP.door.height; // 3.2
const ROOF_Y = SHOP.ceilingHeight; // 4.2
const FRONT_Z = SHOP.door.z - t / 2; // centre line of the front wall
const ZF = HD - t; // inner face of the front wall
const ZB = -HD + t; // inner face of the back wall
const WIN = { z0: -HD * 0.5, z1: HD * 0.5, y0: 0.9, y1: 3.4 }; // side-wall window

// A storefront bay: plinth, top rail, a glass pane and an optional mullion.
function Storefront({ x0, x1 }) {
  const glass = getGlassMaterial();
  const mid = (x0 + x1) / 2;
  const zMin = FRONT_Z - 0.08;
  const zMax = FRONT_Z + 0.08;

  return (
    <>
      <Block min={[x0, 0, zMin]} max={[x1, 0.25, zMax]} material="frameMetal" />
      <Block
        min={[x0, STOREFRONT_TOP - 0.12, zMin]}
        max={[x1, STOREFRONT_TOP, zMax]}
        material="frameMetal"
      />
      <Block
        min={[x0, 0.25, FRONT_Z - 0.03]}
        max={[x1, STOREFRONT_TOP - 0.12, FRONT_Z + 0.03]}
        material={glass}
        castShadow={false}
        receiveShadow={false}
      />
      <Block
        min={[mid - 0.05, 0.25, FRONT_Z - 0.06]}
        max={[mid + 0.05, STOREFRONT_TOP - 0.12, FRONT_Z + 0.06]}
        material="frameMetal"
      />
    </>
  );
}

// A side wall with a glass window, so the interior is visible from the street.
function SideWall({ side }) {
  const x0 = side < 0 ? -HW : HW - t;
  const x1 = x0 + t;
  const midX = (x0 + x1) / 2;
  const glass = getGlassMaterial();

  return (
    <>
      <Block min={[x0, 0, ZB]} max={[x1, height, WIN.z0]} />
      <Block min={[x0, 0, WIN.z1]} max={[x1, height, ZF]} />
      <Block min={[x0, 0, WIN.z0]} max={[x1, WIN.y0, WIN.z1]} />
      <Block min={[x0, WIN.y1, WIN.z0]} max={[x1, height, WIN.z1]} />

      <Block
        min={[midX - 0.03, WIN.y0, WIN.z0]}
        max={[midX + 0.03, WIN.y1, WIN.z1]}
        material={glass}
        castShadow={false}
        receiveShadow={false}
      />
      <Block
        min={[x0, WIN.y0, WIN.z0 - 0.06]}
        max={[x1, WIN.y0 + 0.06, WIN.z1 + 0.06]}
        material="frameMetal"
      />
      <Block
        min={[x0, WIN.y1 - 0.06, WIN.z0 - 0.06]}
        max={[x1, WIN.y1, WIN.z1 + 0.06]}
        material="frameMetal"
      />
    </>
  );
}

export function Planter({ x, z }) {
  return (
    <group position={[x, 0, z]}>
      <mesh
        position={[0, 0.35, 0]}
        geometry={getCylinderGeometry(0.6, 0.5, 0.7, 24)}
        material={getMaterial('planter')}
        castShadow
        receiveShadow
      />
      <mesh
        position={[0, 1.2, 0]}
        geometry={getSphereGeometry(0.8, 14)}
        material={getMaterial('foliage')}
        castShadow
      />
    </group>
  );
}

export default function ShopExterior() {
  return (
    <group>
      {/* Ground and forecourt */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.01, 0]}
        geometry={getPlaneGeometry(90, 90)}
        material={getMaterial('ground')}
        receiveShadow
      />
      <Block min={[-5, -0.02, HD]} max={[5, 0, HD + 6]} material="pavement" />

      {/* Shell: back wall, roof, side walls */}
      <Block min={[-HW, 0, -HD]} max={[HW, height, -HD + t]} />
      <Block min={[-HW, ROOF_Y, -HD]} max={[HW, height, HD]} />
      <SideWall side={-1} />
      <SideWall side={1} />

      {/* Storefront: header, pillars, glass bays, door jambs */}
      <Block min={[-HW, STOREFRONT_TOP, ZF]} max={[HW, height, HD]} />
      <Block min={[-HW, 0, ZF]} max={[-HW + 0.3, STOREFRONT_TOP, HD]} />
      <Block min={[HW - 0.3, 0, ZF]} max={[HW, STOREFRONT_TOP, HD]} />
      <Storefront x0={-HW + 0.3} x1={-DOOR_HALF - 0.12} />
      <Storefront x0={DOOR_HALF + 0.12} x1={HW - 0.3} />
      <Block
        min={[-DOOR_HALF - 0.12, 0, FRONT_Z - 0.08]}
        max={[-DOOR_HALF, STOREFRONT_TOP, FRONT_Z + 0.08]}
        material="frameMetal"
      />
      <Block
        min={[DOOR_HALF, 0, FRONT_Z - 0.08]}
        max={[DOOR_HALF + 0.12, STOREFRONT_TOP, FRONT_Z + 0.08]}
        material="frameMetal"
      />

      {/* Fascia band and illuminated signboard */}
      <Block
        min={[-HW - 0.1, height, HD - 0.25]}
        max={[HW + 0.1, 5.5, HD + 0.25]}
        material="wallAccent"
      />
      <Signboard />

      {/* Interactive entrance */}
      <EntranceDoor />

      {/* Street-side planters */}
      <Planter x={-(HW + 1.1)} z={HD + 1.6} />
      <Planter x={HW + 1.1} z={HD + 1.6} />

      {/* Dusk sky, lit from the same direction as the key light */}
      <Sky
        distance={450000}
        sunPosition={[-9, 6, 11]}
        inclination={0.5}
        azimuth={0.25}
        turbidity={8}
        rayleigh={1.2}
      />
    </group>
  );
}