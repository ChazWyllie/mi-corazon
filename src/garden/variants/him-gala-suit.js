// Him for a dressed-up garden date: black suit jacket with satin lapels and a
// red rose boutonniere over a white open-collar shirt, gold chain with a
// cross, black trousers and dress shoes, curly mushroom top with a low taper.
import { THREE, put, sphere, cyl, lathe, build, makeRng } from '../kit.js';

const L = {
  skin: '#c08867',
  hair: '#141010', // black curls
  fade: '#45373a', // short faded sides
  stubble: '#7a5443',
  eyes: '#1d1410',
  lips: '#9c5d4a',
  suit: '#26242c', // black, lifted a little so folds read at night
  lapel: '#1b1a20',
  shirt: '#f6ecdc', // white, warmed so it does not turn lavender
  gold: '#d9b25c',
  rose: '#c0182e',
  leaf: '#3f6a34',
};

const SUIT = { roughness: 0.75, glow: 0.18, side: 'double' };
const SATIN = { roughness: 0.3, metalness: 0.25, glow: 0.14 };
const SHIRT = { roughness: 0.8, glow: 0.24 };
const ROSE = { roughness: 0.6, glow: 0.32, flatShading: true };

export default {
  who: 'him',
  label: 'Black suit, white open-collar shirt, rose boutonniere',
  dims: {
    height: 1.83,
    shoulder: [0.222, 1.39],
    hip: [0.1, 0.93],
    handDrop: 0.67,
    armRest: 0.11,
    legs: 'swing',
  },
  build: buildHim,
};

// A lathe whose phi range changes with height, for open fronts. Rows are
// [radius, y, phiFrom, phiTo] from bottom to top; phi 0 is the front.
function band(rows, seg) {
  const pos = [];
  const idx = [];
  for (const [r, y, a, b] of rows) {
    for (let j = 0; j <= seg; j++) {
      const phi = a + (b - a) * (j / seg);
      pos.push(r * Math.sin(phi), y, r * Math.cos(phi));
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

function buildHim() {
  const head = { y: 1.655, s: [0.105, 0.119, 0.116] };
  const T = { s: [1.08, 1, 0.72] }; // torso cross-section

  // Jacket: [radius, y, half-opening at the front].
  const jacket = [
    [0.172, 0.8, 0.32], [0.169, 0.88, 0.17], [0.167, 0.98, 0.05], [0.169, 1.06, 0.0],
    [0.175, 1.12, 0.0], [0.188, 1.2, 0.13], [0.202, 1.28, 0.24], [0.21, 1.35, 0.34],
    [0.196, 1.41, 0.45], [0.163, 1.45, 0.58], [0.104, 1.485, 0.8], [0.074, 1.508, 0.95],
  ];
  const PI2 = Math.PI * 2;
  // Satin lapels along the opening: [y, width] (0 at the button).
  const lapelW = { 1.12: 0, 1.2: 0.16, 1.28: 0.27, 1.35: 0.34, 1.41: 0.26, 1.45: 0.3, 1.485: 0.32, 1.508: 0.3 };
  const lapelRows = (side) => jacket.filter(([, y]) => y >= 1.12).map(([r, y, g]) => {
    const w = lapelW[y];
    return side > 0 ? [r + 0.005, y, g, g + w] : [r + 0.005, y, PI2 - g - w, PI2 - g];
  });

  const body = [
    // Trousers at the hips.
    [L.suit, SUIT, put(lathe([[0.15, 0.84], [0.162, 0.9], [0.158, 1.0]], 12), { s: [1, 1, 0.72] })],
    // White shirt under the jacket.
    [L.shirt, SHIRT, put(lathe([
      [0.158, 0.96], [0.162, 1.06], [0.168, 1.12], [0.181, 1.2], [0.195, 1.28], [0.203, 1.35],
      [0.188, 1.41], [0.155, 1.45], [0.097, 1.485], [0.066, 1.5],
    ], 14), T)],
    // Jacket, open in a V above the button.
    [L.suit, SUIT, put(band(jacket.map(([r, y, g]) => [r, y, g, PI2 - g]), 20), T)],
    [L.lapel, SATIN, put(band(lapelRows(1), 3), T)],
    [L.lapel, SATIN, put(band(lapelRows(-1), 3), T)],
    // Button.
    [L.lapel, SATIN, put(sphere(0.009, 6, 4), { p: [0, 1.11, 0.128], s: [1, 1, 0.5] })],
    // Open collar: a V of skin and white collar points over the lapels.
    [L.skin, 'skin', put(new THREE.ConeGeometry(0.045, 0.11, 3), { p: [0, 1.445, 0.118], r: [0, 0, Math.PI], s: [1, 1, 0.35] })],
    [L.shirt, SHIRT, put(lathe([[0.084, 1.47], [0.073, 1.52]], 12, 0.5, PI2 - 1.0))],
    [L.shirt, SHIRT, put(new THREE.ConeGeometry(0.022, 0.06, 3), { p: [0.048, 1.465, 0.098], r: [0.35, 0.45, 2.6], s: [1, 1, 0.3] })],
    [L.shirt, SHIRT, put(new THREE.ConeGeometry(0.022, 0.06, 3), { p: [-0.048, 1.465, 0.098], r: [0.35, -0.45, -2.6], s: [1, 1, 0.3] })],
    // Neck.
    [L.skin, 'skin', put(cyl(0.058, 0.064, 0.15), { p: [0, 1.535, 0] })],
    // Head: cranium plus a firmer jaw.
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, head.y, 0], s: head.s })],
    [L.skin, 'skin', put(sphere(0.085, 12, 8), { p: [0, 1.6, 0.02], s: [1, 0.95, 1.05] })],
    // Ears and stud earrings.
    [L.skin, 'skin', put(sphere(0.028, 8, 6), { p: [0.104, 1.652, 0], s: [0.45, 1, 0.8] })],
    [L.skin, 'skin', put(sphere(0.028, 8, 6), { p: [-0.104, 1.652, 0], s: [0.45, 1, 0.8] })],
    [L.shirt, SHIRT, put(sphere(0.007, 6, 4), { p: [0.112, 1.627, 0.006] })],
    [L.shirt, SHIRT, put(sphere(0.007, 6, 4), { p: [-0.112, 1.627, 0.006] })],
    // Face.
    [L.eyes, 'dark', put(sphere(0.0092, 8, 6), { p: [0.038, 1.668, 0.106], s: [1.2, 0.72, 0.5] })],
    [L.eyes, 'dark', put(sphere(0.0092, 8, 6), { p: [-0.038, 1.668, 0.106], s: [1.2, 0.72, 0.5] })],
    [L.hair, 'hair', put(new THREE.BoxGeometry(0.036, 0.0075, 0.01), { p: [0.04, 1.692, 0.101], r: [0, 0.25, -0.06] })],
    [L.hair, 'hair', put(new THREE.BoxGeometry(0.036, 0.0075, 0.01), { p: [-0.04, 1.692, 0.101], r: [0, -0.25, 0.06] })],
    [L.skin, 'skin', put(sphere(0.014, 8, 6), { p: [0, 1.64, 0.113], s: [0.85, 1.3, 0.95] })],
    [L.lips, 'skin', put(sphere(0.02, 8, 6), { p: [0, 1.598, 0.103], s: [1.3, 0.38, 0.45] })],
    // Thin mustache and chin stubble.
    [L.stubble, 'skin', put(sphere(0.022, 8, 4), { p: [0, 1.613, 0.106], s: [1.35, 0.2, 0.35] })],
    [L.stubble, 'skin', put(sphere(0.03, 8, 6), { p: [0, 1.563, 0.093], s: [0.75, 0.3, 0.4] })],
    // Gold chain with a small cross, at the open collar.
    [L.gold, 'gold', put(new THREE.TorusGeometry(0.075, 0.0045, 3, 16), { p: [0, 1.47, 0.03], r: [Math.PI / 2 - 0.55, 0, 0] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.008, 0.032, 0.006), { p: [0, 1.405, 0.134] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.022, 0.007, 0.006), { p: [0, 1.412, 0.134] })],
    // Red rose boutonniere on his left lapel.
    [L.rose, ROSE, put(new THREE.DodecahedronGeometry(0.017, 0), { p: [0.108, 1.375, 0.138], r: [0.4, 0.3, 0.2] })],
    [L.rose, ROSE, put(new THREE.TorusGeometry(0.01, 0.005, 4, 7), { p: [0.11, 1.378, 0.152], r: [0, 0, 0.3] })],
    [L.leaf, ROSE, put(sphere(1, 6, 4), { p: [0.12, 1.356, 0.136], r: [0.2, 0.3, 0.7], s: [0.006, 0.022, 0.01] })],
    [L.leaf, ROSE, put(sphere(1, 6, 4), { p: [0.096, 1.355, 0.14], r: [0.2, -0.3, -0.6], s: [0.006, 0.02, 0.01] })],
    ...himHair(head),
  ];

  const arm = (side) => [
    // Jacket shoulder and sleeve, a white cuff, then the hand.
    [L.suit, SUIT, put(sphere(0.07, 10, 8), { p: [side * 0.004, -0.004, 0], s: [1, 0.95, 0.95] })],
    [L.suit, SUIT, put(cyl(0.068, 0.055, 0.57, 10), { p: [side * 0.002, -0.31, 0] })],
    [L.suit, SUIT, put(new THREE.RingGeometry(0.044, 0.056, 10), { p: [0, -0.595, 0], r: [Math.PI / 2, 0, 0] })],
    [L.shirt, SHIRT, put(cyl(0.047, 0.048, 0.04, 10), { p: [0, -0.605, 0] })],
    [L.skin, 'skin', put(cyl(0.044, 0.042, 0.04, 8), { p: [0, -0.63, 0] })],
    [L.skin, 'skin', put(sphere(0.045, 8, 6), { p: [0, -0.67, 0.005], s: [0.75, 1.3, 1] })],
  ];

  const leg = () => [
    [L.suit, SUIT, put(cyl(0.086, 0.066, 0.47, 9), { p: [0, -0.22, 0] })],
    [L.suit, SUIT, put(cyl(0.066, 0.06, 0.43, 9), { p: [0, -0.665, 0] })],
    // Black dress shoe, slim and low.
    [L.lapel, SATIN, put(new THREE.CapsuleGeometry(0.044, 0.18, 3, 8), { p: [0, -0.897, 0.05], r: [Math.PI / 2, 0, 0], s: [0.95, 1, 0.75] })],
  ];

  return {
    body: build(body),
    armL: build(arm(-1)), armR: build(arm(1)),
    legL: build(leg()), legR: build(leg()),
  };
}

// Curly mushroom top: a dark shell for volume, many round curls over it
// that reach down over the forehead, and short faded hair on the sides.
function himHair(head) {
  const [sx, sy, sz] = head.s;
  const out = [];
  out.push([L.fade, 'hair', put(sphere(1, 16, 10, Math.PI / 2 + 0.85, Math.PI * 2 - 1.7, Math.PI * 0.22, Math.PI * 0.4), {
    p: [0, head.y - 0.004, -0.004], s: [sx * 1.04, sy * 1.03, sz * 1.04],
  })]);
  out.push([L.hair, 'hair', put(sphere(1, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.4), {
    p: [0, head.y + 0.01, -0.004], s: [sx * 1.1, sy * 1.06, sz * 1.1],
  })]);
  const rng = makeRng(7);
  const n = 150;
  for (let i = 0; i < n; i++) {
    const a = i * 2.399963;
    const u = (i + 0.5) / n;
    const front = Math.max(0, Math.cos(a));
    const back = Math.max(0, -Math.cos(a));
    const maxT = Math.PI * (0.36 - 0.035 * front + 0.03 * back);
    const t = Math.acos(1 - u * (1 - Math.cos(maxT)));
    const lift = 1.1 + 0.09 * (t / maxT);
    const x = Math.sin(t) * Math.sin(a) * sx * lift;
    const y = Math.cos(t) * sy * lift + 0.018;
    const z = Math.sin(t) * Math.cos(a) * sz * lift;
    const r = 0.024 + rng() * 0.013;
    out.push([L.hair, 'hairCurl', put(new THREE.DodecahedronGeometry(r, 0), {
      p: [x, head.y + y, z - 0.004], r: [rng() * 3, rng() * 3, 0],
    })]);
  }
  return out;
}
