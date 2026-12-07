import { Sky } from '@react-three/drei';
import { SHOP } from '../../config/shopConfig';
import { getEmissiveMaterial, getGlassMaterial, getMaterial } from '../../utils/materials';
import { getPlaneGeometry } from '../../utils/geometry';
import Block from './Block';
import EntranceDoor from './EntranceDoor';
import Signboard from './Signboard';

const { width, depth, height, wallThickness: t } = SHOP.exterior;
const HW = width / 2;
const HD = depth / 2;
const DOOR_HALF = SHOP.door.width / 2;
const STOREFRONT_TOP = SHOP.door.height; // 3.2
const ROOF_Y = SHOP.ceilingHeight;
const FRONT_Z = SHOP.door.z - t / 2;
const ZF = HD - t;
const ZB = -HD + t;
const WIN = { z0: -HD * 0.5, z1: HD * 0.5, y0: 0.9, y1: 3.4 };
const CANOPY_Y = 4.55;
const CANOPY_DEPTH = 1.6;

// A storefront bay: charcoal plinth, brass head rail, glass pane and a slim brass mullion.
function Storefront({ x0, x1 }) {
  const glass = getGlassMaterial();
  const mid = (x0 + x1) / 2;
  const zMin = FRONT_Z - 0.04;
  const zMax = FRONT_Z + 0.04;

  return (
    <>
      <Block min={[x0, 0, zMin]} max={[x1, 0.12, zMax + 0.02]} material="charcoal" />
      <Block min={[x0, STOREFRONT_TOP - 0.06, zMin]} max={[x1, STOREFRONT_TOP, zMax]} material="brass" />
      <Block
        min={[x0, 0.12, FRONT_Z - 0.02]}
        max={[x1, STOREFRONT_TOP - 0.06, FRONT_Z + 0.02]}
        material={glass}
        castShadow={false}
        receiveShadow={false}
      />
      <Block
        min={[mid - 0.025, 0.12, FRONT_Z - 0.05]}
        max={[mid + 0.025, STOREFRONT_TOP - 0.06, FRONT_Z + 0.05]}
        material="brass"
      />
    </>
  );
}

// A side wall with a tall glass window, so the lit interior is visible from the street.
function SideWall({ side }) {
  const x0 = side < 0 ? -HW : HW - t;
  const x1 = x0 + t;
  const midX = (x0 + x1) / 2;
  const glass = getGlassMaterial();

  return (
    <>
      <Block min={[x0, 0, ZB]} max={[x1, height, WIN.z0]} material="facade" />
      <Block min={[x0, 0, WIN.z1]} max={[x1, height, ZF]} material="facade" />
      <Block min={[x0, 0, WIN.z0]} max={[x1, WIN.y0, WIN.z1]} material="facade" />
      <Block min={[x0, WIN.y1, WIN.z0]} max={[x1, height, WIN.z1]} material="facade" />
      <Block
        min={[midX - 0.02, WIN.y0, WIN.z0]}
        max={[midX + 0.02, WIN.y1, WIN.z1]}
        material={glass}
        castShadow={false}
        receiveShadow={false}
      />
      {/* Brass sill and head trim around the window */}
      <Block min={[x0, WIN.y0 - 0.03, WIN.z0 - 0.04]} max={[x1, WIN.y0, WIN.z1 + 0.04]} material="brass" />
      <Block min={[x0, WIN.y1, WIN.z0 - 0.04]} max={[x1, WIN.y1 + 0.03, WIN.z1 + 0.04]} material="brass" />
    </>
  );
}

export default function ShopExterior() {
  const brassGlow = getEmissiveMaterial('#d9b26f', 2.6);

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
      <Block min={[-HW, 0, -HD]} max={[HW, height, -HD + t]} material="facade" />
      <Block min={[-HW, ROOF_Y, -HD]} max={[HW, height, HD]} material="facade" />
      <SideWall side={-1} />
      <SideWall side={1} />

      {/* Storefront: header, pillars, glass bays, door jambs */}
      <Block min={[-HW, STOREFRONT_TOP, ZF]} max={[HW, height, HD]} material="facade" />
      <Block min={[-HW, 0, ZF]} max={[-HW + 0.3, STOREFRONT_TOP, HD]} material="facade" />
      <Block min={[HW - 0.3, 0, ZF]} max={[HW, STOREFRONT_TOP, HD]} material="facade" />
      <Storefront x0={-HW + 0.3} x1={-DOOR_HALF - 0.12} />
      <Storefront x0={DOOR_HALF + 0.12} x1={HW - 0.3} />
      <Block
        min={[-DOOR_HALF - 0.12, 0, FRONT_Z - 0.06]}
        max={[-DOOR_HALF, STOREFRONT_TOP, FRONT_Z + 0.06]}
        material="brass"
      />
      <Block
        min={[DOOR_HALF, 0, FRONT_Z - 0.06]}
        max={[DOOR_HALF + 0.12, STOREFRONT_TOP, FRONT_Z + 0.06]}
        material="brass"
      />

      {/* Cantilevered canopy with a warm brass glow along its front edge */}
      <Block
        min={[-HW - 0.3, CANOPY_Y, HD]}
        max={[HW + 0.3, CANOPY_Y + 0.22, HD + CANOPY_DEPTH]}
        material="charcoal"
      />
      <Block
        min={[-HW - 0.3, CANOPY_Y - 0.04, HD + CANOPY_DEPTH - 0.04]}
        max={[HW + 0.3, CANOPY_Y, HD + CANOPY_DEPTH]}
        material="brass"
      />
      <mesh
        position={[0, CANOPY_Y - 0.08, HD + CANOPY_DEPTH + 0.01]}
        geometry={getPlaneGeometry(HW * 2 - 1, 0.03)}
        material={brassGlow}
      />

      {/* Brand sign on the storefront header */}
      <Signboard />

      {/* Interactive entrance */}
      <EntranceDoor />

      {/* Dusk sky, lit from the same direction as the key light */}
      <Sky
        distance={450000}
        sunPosition={[-9, 6, 11]}
        inclination={0.5}
        azimuth={0.25}
        turbidity={6}
        rayleigh={1.0}
      />
    </group>
  );
}
