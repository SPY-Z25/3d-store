import { DECOR_SHELVES, RACKS, SHOP } from '../../config/shopConfig';
import { getCeilingMaterial, getEmissiveMaterial, getFloorMaterial, getMaterial, getSignMaterial } from '../../utils/materials';
import { getPlaneGeometry } from '../../utils/geometry';
import ProductRack from './ProductRack';
import WallBrandPanels from './WallBrandPanels';

// Interior dimensions, measured inside the exterior wall thickness.
const INNER_W = SHOP.exterior.width - 2 * SHOP.exterior.wallThickness;
const INNER_D = SHOP.exterior.depth - 2 * SHOP.exterior.wallThickness;
const ROOF_Y = SHOP.ceilingHeight;
const HALF_W = INNER_W / 2;
const BACK_Z = -(SHOP.exterior.depth / 2 - SHOP.exterior.wallThickness);

// Flush ceiling light bars, running front to back.
const LIGHT_BARS_X = [-4.2, -1.4, 1.4, 4.2];
const LIGHT_LENGTH = INNER_D - 3;

export default function ShopInterior() {
  const floor = getFloorMaterial();
  const ceiling = getCeilingMaterial();
  const wall = getMaterial('wallLight');
  const tube = getEmissiveMaterial('#fff7ea', 3.0);
  const backSign = getSignMaterial({
    key: 'back-sign',
    text: 'মোবাইল গ্যাজেটস',
    sub: 'স্পেশাল অফার',
    bg: '#1b4fb3',
    fg: '#ffe03a',
    width: 1024,
    height: 256,
  });

  return (
    <group>
      {/* Wood-plank floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.005, 0]}
        geometry={getPlaneGeometry(INNER_W, INNER_D)}
        material={floor}
        receiveShadow
      />

      {/* Tile ceiling, facing down */}
      <mesh
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, ROOF_Y - 0.005, 0]}
        geometry={getPlaneGeometry(INNER_W, INNER_D)}
        material={ceiling}
      />

      {/* Flush light bars in the ceiling */}
      {LIGHT_BARS_X.map((x) => (
        <mesh
          key={`bar-${x}`}
          position={[x, ROOF_Y - 0.01, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          geometry={getPlaneGeometry(0.32, LIGHT_LENGTH)}
          material={tube}
        />
      ))}

      {/* Light walls: left, right and back, set just inside the shell */}
      <mesh position={[-HALF_W + 0.01, ROOF_Y / 2, 0]} rotation={[0, Math.PI / 2, 0]} geometry={getPlaneGeometry(INNER_D, ROOF_Y)} material={wall} />
      <mesh position={[HALF_W - 0.01, ROOF_Y / 2, 0]} rotation={[0, -Math.PI / 2, 0]} geometry={getPlaneGeometry(INNER_D, ROOF_Y)} material={wall} />
      <mesh position={[0, ROOF_Y / 2, BACK_Z + 0.01]} geometry={getPlaneGeometry(INNER_W, ROOF_Y)} material={wall} />

      {/* Wall-mounted sign on the back wall, above the speaker gondola */}
      <mesh position={[0, 3.3, BACK_Z + 0.03]} geometry={getPlaneGeometry(3.2, 0.8)} material={backSign} />

      {/* Brand boards on both side walls */}
      <WallBrandPanels />

      {/* Gondolas along both walls and at the back, all solid */}
      {RACKS.map((rack) => (
        <ProductRack key={rack.id} rack={rack} />
      ))}
      {DECOR_SHELVES.map((unit) => (
        <ProductRack key={unit.id} rack={unit} />
      ))}
    </group>
  );
}
