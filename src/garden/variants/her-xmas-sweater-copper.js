// Her by the Christmas tree with today's hair: oversized teal-green crewneck
// sweatshirt with a small cream gondola, sleeves over the hands, dark
// leggings, thin gold necklace, red lips, copper brown shoulder-length hair
// with a middle part and a little red bow at the back.
import { THREE, put, sphere, cyl, lathe, build } from '../kit.js';

const L = {
  skin: '#dca184',
  hair: '#7a3f26', // copper brown
  hairShade: '#5a2c1a',
  bow: '#c41e30',
  eyes: '#1b1210',
  lips: '#b8283a',
  sweater: '#1f8274', // teal green
  rib: '#1a7266',
  cream: '#efe3c4', // gondola graphic
  leggings: '#2c2a31',
  shoes: '#1c1214',
  gold: '#d9b25c',
};

// Sweatshirt profile [radius, y] and its front-to-back squash.
const SWEATER = [
  [0.152, 0.74], [0.156, 0.785], [0.168, 0.82], [0.172, 0.9], [0.168, 1.0],
  [0.166, 1.08], [0.171, 1.16], [0.176, 1.215], [0.17, 1.262], [0.148, 1.297],
  [0.108, 1.325], [0.066, 1.343], [0.052, 1.35],
];
const SQ = 0.74;

function radiusAt(y) {
  for (let i = 1; i < SWEATER.length; i++) {
    const [r0, y0] = SWEATER[i - 1];
    const [r1, y1] = SWEATER[i];
    if (y <= y1) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
  }
  return SWEATER[SWEATER.length - 1][0];
}
// Front of the sweatshirt at (x, y), plus a small lift.
const frontZ = (x, y, lift = 0.004) => SQ * Math.sqrt(Math.max(0, radiusAt(y) ** 2 - x * x)) + lift;

export default {
  who: 'her',
  label: 'Christmas: teal sweatshirt, copper hair, red bow',
  dims: {
    height: 1.61,
    shoulder: [0.148, 1.27],
    hip: [0.068, 0.8],
    handDrop: 0.585,
    armRest: 0.08, // a little more room for the roomy sleeves
    legs: 'swing',
  },
  build: buildHer,
};

function buildHer() {
  const head = { y: 1.5, s: [0.093, 0.108, 0.102] };

  const body = [
    // Leggings under the hem, so the hips are never hollow.
    [L.leggings, 'cloth', put(lathe([[0.128, 0.74], [0.132, 0.8], [0.12, 0.86]], 12), { s: [1, 1, 0.78] })],
    // Oversized sweatshirt with dropped shoulders.
    [L.sweater, 'cloth', put(lathe(SWEATER, 16), { s: [1, 1, SQ] })],
    // Ribbed hem band and crew collar.
    [L.rib, 'cloth', put(cyl(0.155, 0.154, 0.045, 16), { p: [0, 0.762, 0], s: [1, 1, SQ] })],
    [L.rib, 'cloth', put(new THREE.TorusGeometry(0.053, 0.0095, 5, 16), { p: [0, 1.35, 0], r: [Math.PI / 2, 0, 0], s: [1, 0.82, 1] })],
    // Neck.
    [L.skin, 'skin', put(cyl(0.04, 0.043, 0.13), { p: [0, 1.42, 0] })],
    // Head: rounder, softer jaw.
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, head.y, 0], s: head.s })],
    [L.skin, 'skin', put(sphere(0.078, 12, 8), { p: [0, 1.462, 0.015], s: [1, 0.95, 1.05] })],
    // Eyes with winged liner, arched brows, red lips.
    [L.eyes, 'dark', put(sphere(0.0098, 8, 6), { p: [0.034, 1.508, 0.095], s: [1.2, 0.78, 0.5] })],
    [L.eyes, 'dark', put(sphere(0.0098, 8, 6), { p: [-0.034, 1.508, 0.095], s: [1.2, 0.78, 0.5] })],
    // Tiny catchlights.
    [L.cream, 'cloth', put(sphere(0.0026, 5, 4), { p: [0.037, 1.511, 0.1] })],
    [L.cream, 'cloth', put(sphere(0.0026, 5, 4), { p: [-0.031, 1.511, 0.1] })],
    [L.eyes, 'dark', put(new THREE.BoxGeometry(0.014, 0.0035, 0.005), { p: [0.0485, 1.5125, 0.0885], r: [0, 0.5, 0.45] })],
    [L.eyes, 'dark', put(new THREE.BoxGeometry(0.014, 0.0035, 0.005), { p: [-0.0485, 1.5125, 0.0885], r: [0, -0.5, -0.45] })],
    [L.hairShade, 'hair', put(new THREE.BoxGeometry(0.032, 0.005, 0.006), { p: [0.036, 1.532, 0.091], r: [0, 0.3, -0.12] })],
    [L.hairShade, 'hair', put(new THREE.BoxGeometry(0.032, 0.005, 0.006), { p: [-0.036, 1.532, 0.091], r: [0, -0.3, 0.12] })],
    [L.skin, 'skin', put(sphere(0.011, 8, 6), { p: [0, 1.479, 0.101], s: [0.9, 1.15, 1] })],
    [L.lips, 'skin', put(sphere(0.018, 10, 6), { p: [0, 1.445, 0.092], s: [1.25, 0.55, 0.55] })],
    ...necklace(),
    ...gondola(),
    ...herHair(head),
  ];

  const arm = () => [
    // Dropped shoulder, a roomy sleeve, a gathered cuff, fingertips peeking out.
    [L.sweater, 'cloth', put(sphere(0.056, 10, 8), { p: [0, -0.01, 0] })],
    [L.sweater, 'cloth', put(cyl(0.056, 0.05, 0.5, 10), { p: [0, -0.26, 0] })],
    [L.rib, 'cloth', put(cyl(0.047, 0.05, 0.06, 10), { p: [0, -0.538, 0] })],
    [L.shoes, 'dark', put(new THREE.CircleGeometry(0.046, 10), { p: [0, -0.566, 0], r: [Math.PI / 2, 0, 0] })],
    [L.skin, 'skin', put(sphere(0.03, 8, 6), { p: [0, -0.588, 0.004], s: [0.8, 1.1, 0.95] })],
  ];

  const leg = () => [
    [L.leggings, 'cloth', put(sphere(0.06, 10, 6), { p: [0, -0.02, 0] })],
    [L.leggings, 'cloth', put(cyl(0.06, 0.044, 0.4, 10), { p: [0, -0.22, 0] })],
    [L.leggings, 'cloth', put(cyl(0.044, 0.032, 0.36, 10), { p: [0, -0.59, 0] })],
    // Dark shoe.
    [L.shoes, 'dark', put(new THREE.CapsuleGeometry(0.036, 0.1, 3, 8), { p: [0, -0.766, 0.03], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.8] })],
  ];

  return {
    body: build(body),
    armL: build(arm()), armR: build(arm()),
    legL: build(leg()), legR: build(leg()),
  };
}

// A thin tube that follows points on the chest.
function tube(points, radius) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, 20, radius, 3, false);
}

// Fine gold chain lying on the sweatshirt, with a tiny cross.
function necklace() {
  const pts = [];
  for (const [x, y] of [[-0.05, 1.37], [-0.047, 1.33], [-0.036, 1.28], [-0.018, 1.235], [0, 1.218],
    [0.018, 1.235], [0.036, 1.28], [0.047, 1.33], [0.05, 1.37]]) {
    pts.push([x, y, frontZ(x, y, 0.005)]);
  }
  const z = frontZ(0, 1.2, 0.007);
  return [
    [L.gold, 'gold', put(tube(pts, 0.0018))],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.005, 0.02, 0.004), { p: [0, 1.203, z] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.014, 0.0045, 0.004), { p: [0, 1.207, z] })],
  ];
}

// Cream chest graphic: a row of stars, a cable and a gondola cabin, and a
// line of script under it.
function gondola() {
  const out = [];
  const at = (x, y, lift = 0.003) => [x, y, frontZ(x, y, lift)];
  for (let i = -2; i <= 2; i++) {
    out.push([L.cream, 'cloth', put(sphere(0.0042, 5, 4), { p: at(i * 0.016, 1.178 - Math.abs(i) * 0.003), s: [1, 1, 0.5] })]);
  }
  out.push([L.cream, 'cloth', put(new THREE.BoxGeometry(0.078, 0.0035, 0.003), { p: at(0, 1.152), r: [0, 0, 0.22] })]);
  out.push([L.cream, 'cloth', put(new THREE.BoxGeometry(0.004, 0.018, 0.003), { p: at(0.002, 1.14) })]);
  out.push([L.cream, 'cloth', put(new THREE.BoxGeometry(0.044, 0.026, 0.004), { p: at(0.002, 1.118) })]);
  out.push([L.cream, 'cloth', put(sphere(1, 10, 5, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), { p: at(0.002, 1.106), s: [0.022, 0.012, 0.003] })]);
  out.push([L.rib, 'cloth', put(new THREE.BoxGeometry(0.034, 0.009, 0.003), { p: at(0.002, 1.122, 0.0048) })]);
  out.push([L.cream, 'cloth', put(new THREE.BoxGeometry(0.07, 0.006, 0.003), { p: at(0, 1.08), r: [0, 0, -0.08] })]);
  out.push([L.cream, 'cloth', put(new THREE.BoxGeometry(0.044, 0.004, 0.003), { p: at(0, 1.064) })]);
  return out;
}

// Shoulder length with a middle part and face-framing curtain layers.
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
  // The fall to the shoulders, with a soft flip at the ends.
  const gap = 0.62;
  const fall = lathe([
    [0.142, 1.255], [0.13, 1.29], [0.117, 1.35], [0.113, 1.42], [0.112, 1.48], [0.104, 1.53],
  ], 18, gap, Math.PI * 2 - gap * 2);
  out.push([L.hair, 'hair', put(fall, { p: [0, 0, -0.012], s: [1.02, 1, 0.98] })]);
  const inner = lathe([
    [0.132, 1.255], [0.121, 1.29], [0.108, 1.35], [0.104, 1.42], [0.104, 1.48], [0.097, 1.53],
  ], 18, gap, Math.PI * 2 - gap * 2);
  out.push([L.hairShade, 'hair', put(inner, { p: [0, 0, -0.012], s: [1.02, 1, 0.98] })]);
  // Curtain layers from the part down past the cheeks.
  for (const side of [1, -1]) {
    out.push([L.hair, 'hair', put(sphere(1, 10, 8), {
      p: [side * 0.07, 1.49, 0.05], r: [0.1, side * 0.75, side * 0.14], s: [0.028, 0.1, 0.036],
    })]);
  }
  // Little red bow at the back of the head.
  const bz = -0.124;
  for (const side of [1, -1]) {
    out.push([L.bow, 'satin', put(sphere(1, 8, 6), { p: [side * 0.027, 1.537, bz], r: [0, 0, side * 0.25], s: [0.031, 0.02, 0.011] })]);
    out.push([L.bow, 'satin', put(new THREE.BoxGeometry(0.013, 0.04, 0.003), { p: [side * 0.011, 1.512, bz + 0.004], r: [-0.1, 0, side * 0.3] })]);
  }
  out.push([L.bow, 'satin', put(sphere(0.011, 6, 5), { p: [0, 1.536, bz - 0.005] })]);
  return out;
}
