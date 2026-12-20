// Her for a garden date in summer: flowy cream midi sundress with a small
// red floral print and thin straps, gold sandals, long dark brown hair with a
// middle part and face-framing layers, winged liner, rosy cheeks.
import { THREE, put, sphere, cyl, lathe, build, makeRng } from '../kit.js';

const L = {
  skin: '#dca184',
  blush: '#e29484',
  hair: '#3d251a', // dark brown
  hairShade: '#2a1912',
  brows: '#2e1c14',
  eyes: '#24160f',
  lips: '#c03a4a',
  dress: '#f7e3bd', // cream, warmed so it stays cream at night
  print: '#c4182e', // tiny red flowers
  gold: '#d9b25c',
};

const DRESS = { roughness: 0.85, glow: 0.3, side: 'double' };
const PRINT = { roughness: 0.7, glow: 0.3 };

export default {
  who: 'her',
  label: 'Cream floral midi sundress, long dark brown hair',
  dims: {
    height: 1.61,
    shoulder: [0.148, 1.27],
    hip: [0.07, 0.78],
    handDrop: 0.585,
    armRest: 0.05,
    legs: 'swing', // calves show under the midi hem
  },
  build: buildHer,
};

// Skirt profile [radius, y] and its folds, shared by the dress and the print.
const SKIRT = [
  [0.27, 0.36], [0.262, 0.42], [0.235, 0.56], [0.2, 0.72], [0.17, 0.86], [0.145, 0.95],
  [0.122, 1.0], [0.127, 1.08], [0.147, 1.15], [0.138, 1.215],
];
const ZS = 0.84; // front to back squash
const FOLD_K = 8;
const foldAmp = (y) => (y < 0.97 ? 0.055 * Math.pow(1 - (y - 0.36) / 0.61, 1.3) : 0);
const radiusAt = (y) => {
  for (let i = 0; i < SKIRT.length - 1; i++) {
    const [r0, y0] = SKIRT[i], [r1, y1] = SKIRT[i + 1];
    if (y >= y0 && y <= y1) return r0 + (r1 - r0) * ((y - y0) / (y1 - y0));
  }
  return SKIRT[SKIRT.length - 1][0];
};

// Lathe whose radius ripples around phi. Seam sits at the back.
function rippleLathe(points, seg, k, amp) {
  const geo = lathe(points, seg, Math.PI, Math.PI * 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const f = 1 + amp(y) * Math.sin(Math.atan2(x, z) * k);
    pos.setXYZ(i, x * f, y, z * f);
  }
  geo.computeVertexNormals();
  const n = geo.attributes.normal;
  const rows = points.length;
  for (let j = 0; j < rows; j++) {
    const a = j, b = seg * rows + j;
    const v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, v.x, v.y, v.z);
    n.setXYZ(b, v.x, v.y, v.z);
  }
  return geo;
}

// A lathe whose phi range changes with height. Rows are
// [radius, y, phiFrom, phiTo] from bottom to top; phi 0 is the front.
function band(rows, seg, ripple = () => 1) {
  const pos = [];
  const idx = [];
  for (const [r, y, a, b] of rows) {
    for (let j = 0; j <= seg; j++) {
      const phi = a + (b - a) * (j / seg);
      const rr = r * ripple(phi, y);
      pos.push(rr * Math.sin(phi), y, rr * Math.cos(phi));
    }
  }
  for (let i = 0; i < rows.length - 1; i++) {
    for (let j = 0; j < seg; j++) {
      const a = i * (seg + 1) + j, b = a + 1, d = a + seg + 1, c = d + 1;
      idx.push(a, b, d, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

// Thin strap arching over the shoulder from the front of the bodice to the
// back.
function strap() {
  const g = new THREE.TorusGeometry(0.075, 0.0045, 3, 12, Math.PI + 0.6);
  g.rotateZ(-0.3);
  return g;
}

function buildHer() {
  const head = { y: 1.5, s: [0.093, 0.108, 0.102] };

  // Tiny red flowers scattered over the dress, sitting on the folds.
  const print = [];
  const rng = makeRng(23);
  for (let i = 0; i < 80; i++) {
    const y = 0.4 + rng() * 0.76;
    const phi = rng() * Math.PI * 2;
    const r = radiusAt(y) * (1 + foldAmp(y) * Math.sin(phi * FOLD_K)) + 0.004;
    const size = 0.007 + rng() * 0.0045;
    const p = [r * Math.sin(phi), y, r * Math.cos(phi) * ZS];
    print.push([L.print, PRINT, put(new THREE.IcosahedronGeometry(size, 0), { p, r: [0, phi, rng()], s: [1, 1, 0.35] })]);
  }

  const body = [
    // Cream sundress with soft folds in the skirt.
    [L.dress, DRESS, put(rippleLathe(SKIRT, 28, FOLD_K, foldAmp), { s: [1, 1, ZS] })],
    ...print,
    // Thin straps.
    ...[1, -1].map((side) => [L.dress, DRESS, put(strap(), { p: [side * 0.085, 1.25, 0], r: [0, Math.PI / 2, 0], s: [1.27, 1.24, 1] })]),
    // Shoulders and neck.
    [L.skin, 'skin', put(lathe([[0.135, 1.19], [0.15, 1.25], [0.13, 1.305], [0.07, 1.345], [0.044, 1.36]], 14), { s: [1.05, 1, 0.68] })],
    [L.skin, 'skin', put(cyl(0.04, 0.043, 0.13), { p: [0, 1.405, 0] })],
    // Head with a soft jaw.
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, head.y, 0], s: head.s })],
    [L.skin, 'skin', put(sphere(0.078, 12, 8), { p: [0, 1.462, 0.015], s: [1, 0.95, 1.05] })],
    // Eyes with winged liner, brows, nose, lips, rosy cheeks.
    [L.eyes, 'dark', put(sphere(0.0098, 8, 6), { p: [0.034, 1.508, 0.096], s: [1.25, 0.78, 0.5] })],
    [L.eyes, 'dark', put(sphere(0.0098, 8, 6), { p: [-0.034, 1.508, 0.096], s: [1.25, 0.78, 0.5] })],
    [L.eyes, 'dark', put(new THREE.BoxGeometry(0.012, 0.003, 0.005), { p: [0.0465, 1.5115, 0.0895], r: [0, 0.5, 0.45] })],
    [L.eyes, 'dark', put(new THREE.BoxGeometry(0.012, 0.003, 0.005), { p: [-0.0465, 1.5115, 0.0895], r: [0, -0.5, -0.45] })],
    [L.brows, 'hair', put(new THREE.BoxGeometry(0.03, 0.0045, 0.006), { p: [0.036, 1.531, 0.091], r: [0, 0.3, -0.12] })],
    [L.brows, 'hair', put(new THREE.BoxGeometry(0.03, 0.0045, 0.006), { p: [-0.036, 1.531, 0.091], r: [0, -0.3, 0.12] })],
    [L.skin, 'skin', put(sphere(0.011, 8, 6), { p: [0, 1.479, 0.101], s: [0.9, 1.15, 1] })],
    [L.lips, 'skin', put(sphere(0.017, 10, 6), { p: [0, 1.445, 0.092], s: [1.25, 0.55, 0.55] })],
    [L.blush, 'skin', put(sphere(0.013, 8, 6), { p: [0.052, 1.474, 0.079], r: [0, 0.6, 0], s: [1.2, 0.7, 0.3] })],
    [L.blush, 'skin', put(sphere(0.013, 8, 6), { p: [-0.052, 1.474, 0.079], r: [0, -0.6, 0], s: [1.2, 0.7, 0.3] })],
    // Fine gold necklace.
    [L.gold, 'gold', put(new THREE.TorusGeometry(0.058, 0.003, 3, 16), { p: [0, 1.33, 0.025], r: [Math.PI / 2 - 0.6, 0, 0] })],
    ...herHair(head),
  ];

  const arm = () => [
    [L.skin, 'skin', put(sphere(0.037, 10, 8))],
    [L.skin, 'skin', put(cyl(0.036, 0.028, 0.53, 8), { p: [0, -0.29, 0] })],
    [L.skin, 'skin', put(sphere(0.032, 8, 6), { p: [0, -0.585, 0.004], s: [0.75, 1.3, 0.95] })],
  ];

  // Bare legs from the hip pivot (y = 0) to the floor (y = -0.78), in gold
  // sandals.
  const leg = () => [
    [L.skin, 'skin', put(cyl(0.058, 0.046, 0.42, 8), { p: [0, -0.2, 0] })],
    [L.skin, 'skin', put(cyl(0.045, 0.029, 0.36, 8), { p: [0, -0.57, 0] })],
    [L.skin, 'skin', put(new THREE.CapsuleGeometry(0.026, 0.08, 3, 8), { p: [0, -0.752, 0.03], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.8] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.058, 0.01, 0.15), { p: [0, -0.775, 0.03] })],
    [L.gold, 'gold', put(new THREE.TorusGeometry(0.031, 0.004, 3, 10), { p: [0, -0.735, -0.002], r: [Math.PI / 2, 0, 0] })],
    [L.gold, 'gold', put(new THREE.TorusGeometry(0.029, 0.004, 3, 10, Math.PI), { p: [0, -0.756, 0.06] })],
  ];

  return {
    body: build(body),
    armL: build(arm()), armR: build(arm()),
    legL: build(leg()), legR: build(leg()),
  };
}

// Long, middle part, face-framing layers in front of the shoulders, the rest
// falling down her back.
function herHair(head) {
  const [sx, sy, sz] = head.s;
  const y = head.y;
  const out = [];
  // Crown halves tipped apart a little, which draws the part.
  for (const side of [1, -1]) {
    out.push([L.hair, 'hair', put(sphere(1, 10, 8, side > 0 ? Math.PI / 2 : Math.PI * 1.5, Math.PI, 0, Math.PI * 0.3), {
      p: [side * 0.001, y + 0.004, -0.004], r: [0, 0, -side * 0.025], s: [sx * 1.1, sy * 1.08, sz * 1.1],
    })]);
  }
  // Sides and back over the ears, open at the face.
  out.push([L.hair, 'hair', put(sphere(1, 16, 8, Math.PI / 2 + 0.75, Math.PI * 2 - 1.5, Math.PI * 0.28, Math.PI * 0.32), {
    p: [0, y + 0.002, -0.006], s: [sx * 1.12, sy * 1.08, sz * 1.1],
  })]);
  // The long fall: open at the face, then only behind the shoulders lower
  // down. Rows are [radius, y, half-opening at the front].
  const fall = [
    [0.128, 1.075, 2.0], [0.143, 1.11, 1.92], [0.153, 1.17, 1.86], [0.16, 1.24, 1.8],
    [0.156, 1.3, 1.62], [0.138, 1.355, 1.2], [0.122, 1.405, 0.82], [0.116, 1.455, 0.66],
    [0.112, 1.5, 0.62], [0.104, 1.535, 0.62],
  ];
  const waves = (phi, yy) => 1 + (yy < 1.3 ? 0.035 * Math.sin(phi * 9 + yy * 14) : 0);
  const rows = (dr) => fall.map(([r, yy, g]) => [r - dr, yy, g, Math.PI * 2 - g]);
  const S = { p: [0, 0, -0.012], s: [1.02, 1, 0.92] };
  out.push([L.hair, 'hair', put(band(rows(0), 22, waves), S)]);
  out.push([L.hairShade, 'hair', put(band(rows(0.009), 22, waves), S)]);
  for (const side of [1, -1]) {
    // Curtain layers from the part down past the cheeks.
    out.push([L.hair, 'hair', put(sphere(1, 10, 8), {
      p: [side * 0.07, 1.49, 0.05], r: [0.1, side * 0.75, side * 0.14], s: [0.028, 0.1, 0.036],
    })]);
    // Long front layers over the shoulders, ending on the chest.
    out.push([L.hair, 'hair', put(sphere(1, 10, 8), {
      p: [side * 0.106, 1.33, 0.035], r: [0.12, side * 0.5, side * 0.1], s: [0.034, 0.15, 0.04],
    })]);
    out.push([L.hairShade, 'hair', put(sphere(1, 8, 6), {
      p: [side * 0.112, 1.215, 0.05], r: [0.25, side * 0.5, -side * 0.15], s: [0.03, 0.055, 0.034],
    })]);
  }
  return out;
}
