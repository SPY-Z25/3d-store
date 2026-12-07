import { getBoxGeometry, boxFromMinMax } from '../../utils/geometry';
import { getMaterial } from '../../utils/materials';

// Places a box by its min and max corners, which makes the shop layout
// easy to read and to match against the numbers in shopConfig.js.
export default function Block({
  min,
  max,
  material = 'wallExterior',
  castShadow = true,
  receiveShadow = true,
}) {
  const { position, size } = boxFromMinMax(min, max);
  const resolvedMaterial = typeof material === 'string' ? getMaterial(material) : material;

  return (
    <mesh
      position={position}
      geometry={getBoxGeometry(size[0], size[1], size[2])}
      material={resolvedMaterial}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    />
  );
}