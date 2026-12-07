import { RACKS, RECEPTION, SHOP, STORAGE_SHELVES } from '../../config/shopConfig';
import { getEmissiveMaterial, getFloorMaterial, getMaterial } from '../../utils/materials';
import { getPlaneGeometry } from '../../utils/geometry';
import Block from './Block';
import ProductRack from './ProductRack';
import ReceptionCounter from './ReceptionCounter';
import StorageShelves from './StorageShelves';
import { Planter } from './ShopExterior';

// Interior dimensions are measured inside the exterior wall thickness.
const INNER_W = SHOP.exterior.width - 2 * SHOP.exterior.wallThickness;
const INNER_D = SHOP.exterior.depth - 2 * SHOP.exterior.wallThickness;
const ROOF_Y = SHOP.ceilingHeight;
const LED_X = [-4.4, -1.5, 1.5, 4.4];

export default function ShopInterior() {
  const floor = getFloorMaterial();
  const ceiling = getMaterial('ceiling');
  const led = getEmissiveMaterial('#fff6e8', 3);
  const wash = getEmissiveMaterial('#7cf7c6', 1.4);

  return (
    <group>
      {/* Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.005, 0]}
        geometry={getPlaneGeometry(INNER_W, INNER_D)}
        material={floor}
        receiveShadow
      />

      {/* Ceiling plane, facing down */}
      <mesh
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, ROOF_Y - 0.005, 0]}
        geometry={getPlaneGeometry(INNER_W, INNER_D)}
        material={ceiling}
      />

      {/* LED ceiling strips */}
      {LED_X.map((x) => (
        <mesh
          key={`led-${x}`}
          position={[x, ROOF_Y - 0.03, 0]}
          geometry={getPlaneGeometry(0.2, INNER_D - 1.2)}
          rotation={[Math.PI / 2, 0, 0]}
          material={led}
        />
      ))}

      {/* Back accent wall behind the racks, with a coloured wash line */}
      <Block min={[-6.35, 0, -8.65]} max={[6.35, ROOF_Y, -8.6]} material="wallAccent" />
      <mesh
        position={[0, 3.95, -8.57]}
        geometry={getPlaneGeometry(12, 0.03)}
        material={wash}
      />

      {/* Six product racks, each configured in shopConfig.js */}
      {RACKS.map((rack) => (
        <ProductRack key={rack.id} rack={rack} />
      ))}

      {/* Staff counter with feature board */}
      <ReceptionCounter />

      {/* Storage shelving */}
      {STORAGE_SHELVES.map((unit) => (
        <StorageShelves key={unit.id} unit={unit} />
      ))}

      {/* Corner plants */}
      <Planter x={-5.8} z={7.6} />
      <Planter x={5.8} z={7.6} />
    </group>
  );
}