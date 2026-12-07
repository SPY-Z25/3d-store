import { BRAND_PANELS, SHOP } from '../../config/shopConfig';
import { getPlaneGeometry } from '../../utils/geometry';
import { getSignMaterial } from '../../utils/materials';

const HALF_W = (SHOP.exterior.width - 2 * SHOP.exterior.wallThickness) / 2;
const PANEL_W = 1.8;
const PANEL_H = PANEL_W / 3.2; // 512 x 160 texture
const PANEL_Y = 3.3;

// Brand boards mounted flat on the side walls, above each gondola. They are
// fixed to the wall, so nothing hangs from the ceiling.
export default function WallBrandPanels() {
  return (
    <>
      {BRAND_PANELS.map((p) => {
        const material = getSignMaterial({
          key: p.id,
          text: p.text,
          bg: p.bg,
          fg: p.fg,
          width: 512,
          height: 160,
        });
        const x = p.side * (HALF_W - 0.01);
        // Left wall faces +X, right wall faces -X.
        const rotationY = p.side < 0 ? Math.PI / 2 : -Math.PI / 2;
        return (
          <mesh
            key={p.id}
            position={[x, PANEL_Y, p.z]}
            rotation={[0, rotationY, 0]}
            geometry={getPlaneGeometry(PANEL_W, PANEL_H)}
            material={material}
          />
        );
      })}
    </>
  );
}
