// Central layout and gameplay configuration.
// Every system (geometry, collisions, interactions) reads from here, so the
// shop can be re-laid-out by editing one file.
//
// Layout: a long mobile-accessories hall. Tall gondola shelving runs along both
// side walls, a wall-mounted sign closes the back wall, and a wide clear aisle
// runs from the entrance to the back. There is no reception desk, no island,
// and no hanging banners.

export const SHOP = {
  // Exterior footprint. Front (entrance) faces +Z.
  exterior: {
    width: 14,
    depth: 24,
    height: 4.6,
    wallThickness: 0.35,
  },
  // Walkable area inside the walls.
  interiorBounds: {
    minX: -5.8,
    maxX: 5.8,
    minZ: -11.4,
    maxZ: 11.4,
  },
  // Entrance door sits in the front wall.
  door: {
    z: 12, // half of exterior.depth, so the door stays in the front wall
    width: 2.6,
    height: 3.2,
    openDuration: 0.8, // seconds
  },
  // Entrance spawn point (just inside the door, looking into the shop).
  spawn: {
    position: [0, 0, 10.2],
    yaw: Math.PI, // facing -Z
  },
  ceilingHeight: 4.2,
};

export const PLAYER = {
  height: 1.7,
  radius: 0.4, // matches the trolley footprint so its front never clips a rack
  walkSpeed: 3.2,
  runSpeed: 5.0,
  mouseSensitivity: 0.0022,
  touchSensitivity: 0.0042,
  thirdPerson: {
    distance: 3.2,
    height: 1.4,
    lookAtHeight: 0.85, // roughly the trolley handle height
  },
  firstPerson: {
    eyeHeight: 1.6,
  },
};

export const INTERACTION = {
  radius: 2.2, // metres from an interactable to show a prompt
};

// Gondola geometry. Every unit is 3 m long, 2.7 m tall and 0.6 m deep.
//   position   : [x, y, z] of the unit's centre on the floor
//   rotationY  : 0 = front faces +Z, PI/2 = front faces +X, -PI/2 = front faces -X
//   size       : [width, height, depth]
//   kind       : which product category the unit stocks (drives the packs shown)
const UNIT_SIZE = [3, 2.7, 0.6];

// Six product racks. Each one opens a product panel when the player walks up to it.
export const RACKS = [
  {
    id: 'mobile-covers',
    kind: 'mobile-covers',
    title: 'মোবাইল কভার',
    position: [-6.35, 0, -8],
    rotationY: Math.PI / 2,
    size: UNIT_SIZE,
    accent: '#e53935',
    interactive: true,
    products: [
      { id: 'cover-01', name: 'Crystal Clear Case', price: 12.99 },
      { id: 'cover-02', name: 'Carbon Fibre Shell', price: 19.99 },
      { id: 'cover-03', name: 'Leather Wallet Cover', price: 24.99 },
      { id: 'cover-04', name: 'Matte Silicone Case', price: 9.99 },
    ],
  },
  {
    id: 'chargers-cables',
    kind: 'chargers-cables',
    title: 'চার্জার ও ক্যাবল',
    position: [-6.35, 0, -3],
    rotationY: Math.PI / 2,
    size: UNIT_SIZE,
    accent: '#1e88e5',
    interactive: true,
    products: [
      { id: 'chg-01', name: '30W USB-C Charger', price: 22.99 },
      { id: 'chg-02', name: 'Braided Lightning Cable', price: 9.49 },
      { id: 'chg-03', name: 'Wireless Pad 15W', price: 27.99 },
      { id: 'chg-04', name: 'Car Fast Charger', price: 14.99 },
    ],
  },
  {
    id: 'earphones-headphones',
    kind: 'earphones-headphones',
    title: 'ইয়ারফোন ও হেডফোন',
    position: [6.35, 0, -8],
    rotationY: -Math.PI / 2,
    size: UNIT_SIZE,
    accent: '#fbc02d',
    interactive: true,
    products: [
      { id: 'ear-01', name: 'Wireless Earbuds Pro', price: 59.99 },
      { id: 'ear-02', name: 'Over-Ear ANC Headphones', price: 129.99 },
      { id: 'ear-03', name: 'Sport Neckband', price: 34.99 },
      { id: 'ear-04', name: 'Gaming Headset', price: 79.99 },
    ],
  },
  {
    id: 'power-banks',
    kind: 'power-banks',
    title: 'পাওয়ার ব্যাংক',
    position: [6.35, 0, -3],
    rotationY: -Math.PI / 2,
    size: UNIT_SIZE,
    accent: '#43a047',
    interactive: true,
    products: [
      { id: 'pb-01', name: '10000mAh Slim Bank', price: 29.99 },
      { id: 'pb-02', name: '20000mAh PD Bank', price: 44.99 },
      { id: 'pb-03', name: 'Magnetic Power Bank', price: 39.99 },
      { id: 'pb-04', name: 'Solar Travel Bank', price: 52.99 },
    ],
  },
  {
    id: 'smart-watches',
    kind: 'smart-watches',
    title: 'স্মার্ট ওয়াচ',
    position: [6.35, 0, 2],
    rotationY: -Math.PI / 2,
    size: UNIT_SIZE,
    accent: '#8e24aa',
    interactive: true,
    products: [
      { id: 'sw-01', name: 'Fitness Tracker Band', price: 39.99 },
      { id: 'sw-02', name: 'AMOLED Smart Watch', price: 89.99 },
      { id: 'sw-03', name: 'Rugged Outdoor Watch', price: 149.99 },
      { id: 'sw-04', name: 'Kids Smart Watch', price: 49.99 },
    ],
  },
  {
    id: 'speakers',
    kind: 'speakers',
    title: 'স্পিকার',
    position: [0, 0, -11.3],
    rotationY: 0,
    size: [3, 2.7, 0.6],
    accent: '#fb8c00',
    interactive: true,
    products: [
      { id: 'spk-01', name: 'Portable Bluetooth Speaker', price: 49.99 },
      { id: 'spk-02', name: 'Waterproof Party Speaker', price: 89.99 },
      { id: 'spk-03', name: 'Mini Pocket Speaker', price: 19.99 },
      { id: 'spk-04', name: 'Soundbar Mini', price: 119.99 },
    ],
  },
];

// Decorative gondolas that fill the rest of each wall, like a real store.
// They are solid, but they do not open a panel.
export const DECOR_SHELVES = [
  { id: 'decor-left-2', kind: 'earphones-headphones', title: 'নতুন আগমন', position: [-6.35, 0, 2], rotationY: Math.PI / 2, size: UNIT_SIZE, accent: '#00acc1', interactive: false },
  { id: 'decor-left-7', kind: 'power-banks', title: 'বেস্ট অফার', position: [-6.35, 0, 7], rotationY: Math.PI / 2, size: UNIT_SIZE, accent: '#ffb300', interactive: false },
  { id: 'decor-right-7', kind: 'smart-watches', title: 'বিগ সেল', position: [6.35, 0, 7], rotationY: -Math.PI / 2, size: UNIT_SIZE, accent: '#d81b60', interactive: false },
  { id: 'decor-back-left', kind: 'mobile-covers', title: 'কভার', position: [-4.6, 0, -11.3], rotationY: 0, size: UNIT_SIZE, accent: '#3949ab', interactive: false },
  { id: 'decor-back-right', kind: 'chargers-cables', title: 'চার্জার', position: [4.6, 0, -11.3], rotationY: 0, size: UNIT_SIZE, accent: '#00897b', interactive: false },
];

// Wall-mounted brand panels above the gondolas on both side walls.
//   side : -1 = left wall, 1 = right wall
//   z    : position along the shop, centred over a gondola
export const BRAND_PANELS = [
  { id: 'brand-l1', side: -1, z: -8, text: 'NOVA', bg: '#ffffff', fg: '#1b1b1b' },
  { id: 'brand-l2', side: -1, z: -3, text: 'ZENO', bg: '#111111', fg: '#f5f5f5' },
  { id: 'brand-l3', side: -1, z: 2, text: 'PULSE', bg: '#ffb300', fg: '#1b1b1b' },
  { id: 'brand-l4', side: -1, z: 7, text: 'AURA', bg: '#e8f5e9', fg: '#1b5e20' },
  { id: 'brand-r1', side: 1, z: -8, text: 'ORBIT', bg: '#ff6d00', fg: '#ffffff' },
  { id: 'brand-r2', side: 1, z: -3, text: 'VOLT', bg: '#fdd835', fg: '#1b1b1b' },
  { id: 'brand-r3', side: 1, z: 2, text: 'SONIC', bg: '#1ec8c8', fg: '#0b1b1b' },
  { id: 'brand-r4', side: 1, z: 7, text: 'FLUX', bg: '#2f5bd1', fg: '#ffffff' },
];
