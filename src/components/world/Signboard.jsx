import { SHOP } from '../../config/shopConfig';
import { getEmissiveMaterial, getLabelMaterial } from '../../utils/materials';
import { getBoxGeometry, getPlaneGeometry } from '../../utils/geometry';

// The label texture is 2048x160, a 12.8:1 ratio, so the plane is sized to match
// and the text is never stretched.
const SIGN_W = SHOP.exterior.width - 1.2;
const SIGN_H = SIGN_W / 12.8;
const SIGN_Y = 5.0;
const SIGN_Z = SHOP.door.z + 0.27;

export default function Signboard() {
  const material = getLabelMaterial({
    key: 'sign',
    text: 'Virtual Mobile Store',
    subtext: 'Phones · Audio · Power · Wearables',
    accent: '#7cf7c6',
    width: 2048,
    height: 160,
  });

  return (
    <group>
      <mesh
        position={[0, SIGN_Y, SIGN_Z]}
        geometry={getPlaneGeometry(SIGN_W, SIGN_H)}
        material={material}
      />
      {/* Neon underline along the bottom of the fascia */}
      <mesh
        position={[0, 4.62, SIGN_Z - 0.02]}
        geometry={getBoxGeometry(SIGN_W, 0.02, 0.02)}
        material={getEmissiveMaterial('#7cf7c6', 3)}
      />
    </group>
  );
}