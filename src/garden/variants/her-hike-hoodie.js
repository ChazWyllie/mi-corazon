// Her on a mountain hike: oversized cream hoodie with the hood down,
// kangaroo pocket and drawstrings, short black shorts, white crew socks,
// chunky white sneakers, long dark brown hair worn loose.
import { THREE, put, sphere, cyl, lathe, build } from '../kit.js';

const L = {
  skin: '#dca184',
  blush: '#e5a08f',
  hair: '#4a2b1d', // dark brown
  hairShade: '#33201a',
  eyes: '#1b1210',
  lips: '#c45a68', // soft pink
  hoodie: '#ece3d2', // cream
  hoodieShade: '#c9bca6',
  shorts: '#2a272e',
  white: '#f3f0ea', // socks, drawstrings, sneakers
  sole: '#cfc9c1',
};

export default {
  who: 'her',
  label: 'Hike: oversized cream hoodie, shorts, long dark hair',
  dims: {
    height: 1.61,
    shoulder: [0.155, 1.27],
    hip: [0.068, 0.82],
    handDrop: 0.585,
    armRest: 0.07,
    legs: 'swing',
  },
  build: buildHer,
};

function buildHer() {
  const head = { y: 1.5, s: [0.093, 0.108, 0.102] };
  const hz = 0.74; // depth squash of the hoodie

  const body = [
    // Oversized hoodie: boxy, blousing over a ribbed hem band.
    [L.hoodie, 'cloth', put(lathe([
      [0.142, 0.745], [0.15, 0.77], [0.155, 0.79], [0.162, 0.83], [0.16, 0.92],
      [0.152, 1.02], [0.154, 1.1], [0.162, 1.18], [0.164, 1.24], [0.148, 1.29],
      [0.112, 1.325], [0.07, 1.348], [0.046, 1.362],
    ], 16), { s: [1.02, 1, hz] })],
    // Inside of the hem, in shadow.
    [L.hoodieShade, 'cloth', put(new THREE.CircleGeometry(0.15, 16), { p: [0, 0.75, 0], r: [Math.PI / 2, 0, 0], s: [1.02, 1, hz] })],
    // Kangaroo pocket: a raised panel with slanted openings.
    [L.hoodie, 'cloth', put(lathe([[0.168, 0.8], [0.169, 0.86], [0.163, 0.94], [0.156, 0.96]], 8, -0.62, 1.24), { s: [1.02, 1, hz] })],
    [L.hoodieShade, 'cloth', put(new THREE.BoxGeometry(0.007, 0.085, 0.01), { p: [0.088, 0.885, 0.108], r: [0, 0.5, -0.35] })],
    [L.hoodieShade, 'cloth', put(new THREE.BoxGeometry(0.007, 0.085, 0.01), { p: [-0.088, 0.885, 0.108], r: [0, -0.5, 0.35] })],
    // Neckline band, lower at the front.
    [L.hoodie, 'cloth', put(new THREE.TorusGeometry(0.052, 0.011, 6, 16), { p: [0, 1.352, 0.006], r: [Math.PI / 2 - 0.3, 0, 0], s: [1.08, 1, 0.92] })],
    // Hood lying down on the upper back, its opening in shadow.
    [L.hoodie, 'cloth', put(sphere(1, 14, 8), { p: [0, 1.205, -0.1], r: [-0.2, 0, 0], s: [0.15, 0.1, 0.045] })],
    [L.hoodieShade, 'cloth', put(sphere(1, 10, 6), { p: [0, 1.272, -0.112], r: [-0.2, 0, 0], s: [0.105, 0.02, 0.03] })],
    // Drawstrings with aglets.
    [L.white, 'cloth', put(cyl(0.0035, 0.0035, 0.15, 5), { p: [0.03, 1.27, 0.103], r: [-0.28, 0, 0] })],
    [L.white, 'cloth', put(cyl(0.0035, 0.0035, 0.13, 5), { p: [-0.03, 1.28, 0.1], r: [-0.28, 0, 0.04] })],
    [L.white, 'cloth', put(cyl(0.005, 0.005, 0.02, 5), { p: [0.03, 1.19, 0.124], r: [-0.28, 0, 0] })],
    [L.white, 'cloth', put(cyl(0.005, 0.005, 0.02, 5), { p: [-0.033, 1.21, 0.119], r: [-0.28, 0, 0.04] })],
    // Neck.
    [L.skin, 'skin', put(cyl(0.04, 0.043, 0.13), { p: [0, 1.405, 0] })],
    // Head: rounder, softer jaw.
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, head.y, 0], s: head.s })],
    [L.skin, 'skin', put(sphere(0.078, 12, 8), { p: [0, 1.462, 0.015], s: [1, 0.95, 1.05] })],
    // Small eyes with winged liner, brows, rosy cheeks, pink lips.
    [L.eyes, 'dark', put(sphere(0.0095, 8, 6), { p: [0.034, 1.507, 0.0955], s: [1.3, 0.8, 0.5] })],
    [L.eyes, 'dark', put(sphere(0.0095, 8, 6), { p: [-0.034, 1.507, 0.0955], s: [1.3, 0.8, 0.5] })],
    [L.eyes, 'dark', put(new THREE.BoxGeometry(0.012, 0.003, 0.005), { p: [0.0465, 1.511, 0.089], r: [0, 0.5, 0.45] })],
    [L.eyes, 'dark', put(new THREE.BoxGeometry(0.012, 0.003, 0.005), { p: [-0.0465, 1.511, 0.089], r: [0, -0.5, -0.45] })],
    [L.hairShade, 'hair', put(new THREE.BoxGeometry(0.03, 0.005, 0.006), { p: [0.036, 1.53, 0.091], r: [0, 0.3, -0.12] })],
    [L.hairShade, 'hair', put(new THREE.BoxGeometry(0.03, 0.005, 0.006), { p: [-0.036, 1.53, 0.091], r: [0, -0.3, 0.12] })],
    [L.blush, 'skin', put(sphere(0.013, 8, 6), { p: [0.053, 1.478, 0.08], r: [0, 0.55, 0], s: [1.15, 0.6, 0.3] })],
    [L.blush, 'skin', put(sphere(0.013, 8, 6), { p: [-0.053, 1.478, 0.08], r: [0, -0.55, 0], s: [1.15, 0.6, 0.3] })],
    [L.skin, 'skin', put(sphere(0.011, 8, 6), { p: [0, 1.479, 0.101], s: [0.9, 1.15, 1] })],
    [L.lips, 'skin', put(sphere(0.017, 10, 6), { p: [0, 1.445, 0.092], s: [1.25, 0.55, 0.55] })],
    ...herHair(head),
  ];

  // Baggy sleeve that swallows half the hand.
  const arm = () => [
    [L.hoodie, 'cloth', put(sphere(0.064, 10, 8), { s: [1, 0.95, 0.95] })],
    [L.hoodie, 'cloth', put(lathe([
      [0.044, -0.55], [0.047, -0.515], [0.054, -0.5], [0.058, -0.42], [0.06, -0.25], [0.063, -0.1], [0.064, 0],
    ], 10))],
    [L.skin, 'skin', put(sphere(0.032, 8, 6), { p: [0, -0.585, 0.004], s: [0.75, 1.3, 0.95] })],
  ];

  // Shorts, bare legs, crew socks and chunky sneakers.
  const leg = () => [
    [L.shorts, 'cloth', put(cyl(0.074, 0.07, 0.13, 10), { p: [0, -0.05, 0] })],
    [L.skin, 'skin', put(lathe([
      [0.03, -0.76], [0.033, -0.7], [0.042, -0.6], [0.046, -0.53], [0.042, -0.44],
      [0.046, -0.39], [0.056, -0.25], [0.063, -0.1], [0.06, 0],
    ], 10))],
    [L.white, 'cloth', put(cyl(0.036, 0.034, 0.13, 10), { p: [0, -0.7, 0] })],
    [L.white, 'cloth', put(new THREE.CapsuleGeometry(0.04, 0.15, 3, 10), { p: [0, -0.77, 0.035], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.95] })],
    [L.white, 'cloth', put(sphere(0.04, 10, 6), { p: [0, -0.745, -0.02], s: [0.95, 1, 1] })],
    [L.sole, 'cloth', put(new THREE.CapsuleGeometry(0.043, 0.16, 3, 10), { p: [0, -0.8, 0.035], r: [Math.PI / 2, 0, 0], s: [1.02, 1, 0.5] })],
  ];

  return {
    body: build(body),
    armL: build(arm()), armR: build(arm()),
    legL: build(leg()), legR: build(leg()),
  };
}

// Long, loose, middle part, face-framing layers; the length falls down the
// back over the hood and a strand drops in front of each shoulder.
function herHair(head) {
  const [sx, sy, sz] = head.s;
  const y = head.y;
  const out = [];
  // Crown in two halves tipped apart a little, which draws the part.
  for (const side of [1, -1]) {
    out.push([L.hair, 'hair', put(sphere(1, 10, 8, side > 0 ? Math.PI / 2 : Math.PI * 1.5, Math.PI, 0, Math.PI * 0.3), {
      p: [side * 0.001, y + 0.004, -0.004], r: [0, 0, -side * 0.025], s: [sx * 1.1, sy * 1.08, sz * 1.1],
    })]);
  }
  // Sides and back over the ears, open at the face.
  out.push([L.hair, 'hair', put(sphere(1, 16, 8, Math.PI / 2 + 0.75, Math.PI * 2 - 1.5, Math.PI * 0.28, Math.PI * 0.32), {
    p: [0, y + 0.002, -0.006], s: [sx * 1.12, sy * 1.08, sz * 1.1],
  })]);
  // Around the head down to the shoulders.
  const gap = 0.62;
  const fall = lathe([
    [0.132, 1.26], [0.128, 1.3], [0.121, 1.36], [0.116, 1.42], [0.112, 1.48], [0.104, 1.53],
  ], 18, gap, Math.PI * 2 - gap * 2);
  out.push([L.hair, 'hair', put(fall, { p: [0, 0, -0.012], s: [1.02, 1, 0.98] })]);
  const inner = lathe([
    [0.122, 1.26], [0.118, 1.3], [0.112, 1.36], [0.107, 1.42], [0.104, 1.48], [0.097, 1.53],
  ], 18, gap, Math.PI * 2 - gap * 2);
  out.push([L.hairShade, 'hair', put(inner, { p: [0, 0, -0.012], s: [1.02, 1, 0.98] })]);
  // The length down the back, over the hood.
  const back = lathe([
    [0.1, 0.99], [0.113, 1.01], [0.122, 1.06], [0.128, 1.15], [0.13, 1.24], [0.126, 1.31], [0.12, 1.38], [0.114, 1.44],
  ], 14, Math.PI - 1.2, 2.4);
  out.push([L.hair, 'hair', put(back, { p: [0, 0, 0], s: [1.08, 1, 1.25] })]);
  // Soft uneven ends.
  for (const [a, len] of [[-0.62, 0.05], [-0.2, 0.065], [0.2, 0.058], [0.62, 0.045]]) {
    const r = 0.104;
    out.push([L.hair, 'hair', put(sphere(1, 8, 6), {
      p: [r * 1.08 * Math.sin(a), 1.0, -r * 1.25 * Math.cos(a)], r: [0.12, a, 0], s: [0.034, len, 0.012],
    })]);
  }
  // Curtain layers from the part down past the cheeks.
  for (const side of [1, -1]) {
    out.push([L.hair, 'hair', put(sphere(1, 10, 8), {
      p: [side * 0.07, 1.49, 0.05], r: [0.1, side * 0.75, side * 0.14], s: [0.028, 0.1, 0.036],
    })]);
    // A strand over the front of each shoulder, onto the chest.
    out.push([L.hair, 'hair', put(sphere(1, 10, 8), {
      p: [side * 0.088, 1.29, 0.07], r: [-0.32, side * 0.3, side * 0.06], s: [0.04, 0.16, 0.026],
    })]);
  }
  return out;
}
