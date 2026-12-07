import { PLAYER, RACKS, RECEPTION, SHOP, STORAGE_SHELVES } from '../config/shopConfig';
import { doorRuntime } from '../store/worldRuntime';
import { clamp } from './math';

// Solids are oriented rectangles on the floor plane (XZ).
//   cx, cz : centre
//   hx, hz : half-extents along the rectangle's own local axes
//   angle  : rotation about Y, using three.js rotation.y convention
// The player is a circle of PLAYER.radius, so every test is circle vs rectangle.

const { width, depth, wallThickness: T } = SHOP.exterior;
const HW = width / 2;
const HD = depth / 2;
const DOOR_HALF = SHOP.door.width / 2;
const DOOR_Z = SHOP.door.z - T / 2;
const EXTERIOR_MAX_Z = 12;
const SUB_STEP = PLAYER.radius * 0.4;

function rect(id, cx, cz, hx, hz, angle = 0) {
  return { id, cx, cz, hx, hz, angle };
}

// Footprint of an axis-aligned-by-quarter-turn object such as a rack or shelf.
function fromSize(id, position, rotationY, size) {
  const [w, , d] = size;
  const quarterTurn = Math.abs(Math.sin(rotationY)) > 0.5;
  return rect(
    id,
    position[0],
    position[2],
    quarterTurn ? d / 2 : w / 2,
    quarterTurn ? w / 2 : d / 2
  );
}

// Static solids mirror the Part 2 geometry: shell walls, storefront glass,
// reception counter and board, racks, storage shelves and planters.
const STATIC_SOLIDS = [
  rect('wall-back', 0, -HD + T / 2, HW, T / 2),
  rect('wall-left', -HW + T / 2, 0, T / 2, HD - T),
  rect('wall-right', HW - T / 2, 0, T / 2, HD - T),
  rect('front-left', (-HW - DOOR_HALF) / 2, DOOR_Z, (HW - DOOR_HALF) / 2, T / 2),
  rect('front-right', (HW + DOOR_HALF) / 2, DOOR_Z, (HW - DOOR_HALF) / 2, T / 2),
  rect(
    'reception-counter',
    RECEPTION.position[0],
    RECEPTION.position[2],
    RECEPTION.size[0] / 2,
    RECEPTION.size[2] / 2
  ),
  rect(
    'reception-board',
    RECEPTION.position[0],
    RECEPTION.position[2] - RECEPTION.size[2] / 2 - 0.6,
    2.8,
    0.06
  ),
  ...RACKS.map((rack) => fromSize(rack.id, rack.position, rack.rotationY, rack.size)),
  ...STORAGE_SHELVES.map((unit) => fromSize(unit.id, unit.position, unit.rotationY, unit.size)),
  // Corner planters from ShopInterior.jsx
  rect('planter-left', -5.8, 7.6, 0.6, 0.6),
  rect('planter-right', 5.8, 7.6, 0.6, 0.6),
];

// The entrance leaf swings about its hinge, so it is rebuilt from the
// live door angle each time the active solid list is requested.
const DOOR_LEAF = rect('entrance-door', 0, DOOR_Z, DOOR_HALF, 0.05, 0);
const ACTIVE_SOLIDS = [...STATIC_SOLIDS, DOOR_LEAF];

function updateDoorLeaf() {
  const a = doorRuntime.angle;
  const hingeX = -DOOR_HALF;
  DOOR_LEAF.cx = hingeX + Math.cos(a) * DOOR_HALF;
  DOOR_LEAF.cz = DOOR_Z - Math.sin(a) * DOOR_HALF;
  DOOR_LEAF.angle = a;
}

export function getActiveSolids() {
  updateDoorLeaf();
  return ACTIVE_SOLIDS;
}

export function getStaticSolids() {
  return STATIC_SOLIDS;
}

export function getStaticSolid(id) {
  return STATIC_SOLIDS.find((s) => s.id === id) ?? null;
}

// Distance from a point to a solid. Returns 0 when the point is inside.
export function distanceToSolid(x, z, s) {
  const dx = x - s.cx;
  const dz = z - s.cz;
  const c = Math.cos(s.angle);
  const sn = Math.sin(s.angle);
  const lx = dx * c - dz * sn;
  const lz = dx * sn + dz * c;
  const ox = Math.max(Math.abs(lx) - s.hx, 0);
  const oz = Math.max(Math.abs(lz) - s.hz, 0);
  return Math.hypot(ox, oz);
}

// Pushes a circle out of one solid, if they overlap.
function pushOut(p, solids) {
  const r = PLAYER.radius;

  for (let i = 0; i < solids.length; i++) {
    const s = solids[i];
    const dx = p.x - s.cx;
    const dz = p.z - s.cz;
    const c = Math.cos(s.angle);
    const sn = Math.sin(s.angle);

    // Circle centre expressed in the rectangle's local frame.
    const lx = dx * c - dz * sn;
    const lz = dx * sn + dz * c;

    const qx = clamp(lx, -s.hx, s.hx);
    const qz = clamp(lz, -s.hz, s.hz);
    const ox = lx - qx;
    const oz = lz - qz;
    const d2 = ox * ox + oz * oz;

    if (d2 >= r * r) continue;

    let nx;
    let nz;
    let push;

    if (d2 > 1e-10) {
      // Centre is outside the rectangle but within the radius.
      const d = Math.sqrt(d2);
      nx = ox / d;
      nz = oz / d;
      push = r - d;
    } else {
      // Centre is inside the rectangle: exit through the nearest face.
      const penX = s.hx - Math.abs(lx);
      const penZ = s.hz - Math.abs(lz);
      if (penX < penZ) {
        nx = lx >= 0 ? 1 : -1;
        nz = 0;
        push = penX + r;
      } else {
        nx = 0;
        nz = lz >= 0 ? 1 : -1;
        push = penZ + r;
      }
    }

    // Convert the local push back into world space.
    const mx = nx * push;
    const mz = nz * push;
    p.x += mx * c + mz * sn;
    p.z += -mx * sn + mz * c;
  }
}

// Keeps the player inside the shop, or in the doorway and street beyond it
// when the entrance is open.
export function clampToBounds(p, doorOpen) {
  const { minX, maxX, minZ, maxZ } = SHOP.interiorBounds;
  const r = PLAYER.radius;

  // Passing through the open doorway lets the player step out onto the street.
  const inGap = doorOpen && Math.abs(p.x) <= DOOR_HALF - r;
  const zLimit = p.z > maxZ || inGap ? EXTERIOR_MAX_Z : maxZ;

  p.x = clamp(p.x, minX, maxX);
  p.z = clamp(p.z, minZ, zLimit);
}

// Moves the player by (dx, dz) in small substeps, resolving collisions after
// each one. Substeps are shorter than the player radius, so a single frame
// cannot tunnel through a wall, rack or door leaf.
export function moveWithCollision(p, dx, dz, doorOpen) {
  const distance = Math.hypot(dx, dz);
  if (distance === 0) return;

  const steps = Math.max(1, Math.ceil(distance / SUB_STEP));
  const sx = dx / steps;
  const sz = dz / steps;
  const solids = getActiveSolids();

  for (let i = 0; i < steps; i++) {
    p.x += sx;
    p.z += sz;
    for (let pass = 0; pass < 3; pass++) {
      pushOut(p, solids);
    }
    clampToBounds(p, doorOpen);
  }
}

// Finds the furthest point along pivot to desired that is clear of solids
// by at least margin. Used to pull the third-person camera in front of walls.
export function occludeCamera(px, pz, dx, dz, margin) {
  const solids = getActiveSolids();
  const samples = 10;

  for (let i = samples; i >= 0; i--) {
    const t = i / samples;
    const x = px + (dx - px) * t;
    const z = pz + (dz - pz) * t;

    let blocked = false;
    for (let j = 0; j < solids.length; j++) {
      if (distanceToSolid(x, z, solids[j]) < margin) {
        blocked = true;
        break;
      }
    }

    if (!blocked) return { x, z };
  }

  return { x: px, z: pz };
}