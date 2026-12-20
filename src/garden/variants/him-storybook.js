// Him in a storybook style: slightly big round head, soft rounded shapes,
// dot eyes, rosy cheeks. Black shirt with an open collar, light jeans,
// white sneakers, gold chain with a cross, stud earrings, curly mushroom
// top with a low taper fade.
import { THREE, put, sphere, cyl, lathe, build, makeRng } from '../kit.js';

const L = {
  skin: '#c28a69',
  hair: '#161112', // black curls
  fade: '#4a3b3e', // short faded sides
  stubble: '#7a5443',
  eyes: '#1c1210',
  blush: '#d6806c',
  lips: '#9c5d4a',
  shirt: '#1e1d23', // black
  jeans: '#8aa6ca', // light wash
  white: '#efebe6', // sneakers, stud earrings
  gold: '#d9b25c',
};

export default {
  who: 'him',
  label: 'Storybook: black shirt, light jeans, curly mushroom fade',
  dims: {
    height: 1.53,
    shoulder: [0.19, 1.12],
    hip: [0.085, 0.66],
    handDrop: 0.515,
    armRest: 0.12,
    legs: 'swing',
  },
  build: buildHim,
};

function buildHim() {
  const head = { y: 1.33, s: [0.126, 0.13, 0.12] };

  const body = [
    // Hips and seat of the jeans.
    [L.jeans, 'cloth', put(lathe([[0.148, 0.6], [0.155, 0.64], [0.148, 0.68]], 16), { s: [1, 1, 0.72] })],
    // Shirt: soft rounded chest, untucked.
    [L.shirt, 'cloth', put(lathe([
      [0.165, 0.615], [0.164, 0.7], [0.17, 0.82], [0.188, 0.95], [0.195, 1.04],
      [0.183, 1.105], [0.145, 1.148], [0.088, 1.172], [0.06, 1.182],
    ], 16), { s: [1.05, 1, 0.74] })],
    // Open collar.
    [L.skin, 'skin', put(new THREE.ConeGeometry(0.038, 0.09, 3), { p: [0, 1.135, 0.104], r: [0, 0, Math.PI], s: [1, 1, 0.35] })],
    [L.shirt, 'cloth', put(lathe([[0.068, 1.162], [0.06, 1.2]], 12, 0.55, Math.PI * 2 - 1.1))],
    // Neck.
    [L.skin, 'skin', put(cyl(0.047, 0.052, 0.09), { p: [0, 1.19, 0] })],
    // Round head, a little firmer at the jaw than hers.
    [L.skin, 'skin', put(lathe([
      [0.001, 1.198], [0.058, 1.202], [0.092, 1.218], [0.114, 1.245], [0.124, 1.285],
      [0.127, 1.33], [0.121, 1.38], [0.103, 1.42], [0.07, 1.447], [0.001, 1.458],
    ], 18), { s: [1, 1, 0.95] })],
    // Ears and stud earrings.
    [L.skin, 'skin', put(sphere(0.026, 8, 6), { p: [0.125, 1.318, 0], s: [0.45, 1, 0.8] })],
    [L.skin, 'skin', put(sphere(0.026, 8, 6), { p: [-0.125, 1.318, 0], s: [0.45, 1, 0.8] })],
    [L.white, 'cloth', put(sphere(0.007, 6, 4), { p: [0.132, 1.296, 0.005] })],
    [L.white, 'cloth', put(sphere(0.007, 6, 4), { p: [-0.132, 1.296, 0.005] })],
    ...face(),
    // Gold chain with a small cross.
    [L.gold, 'gold', put(new THREE.TorusGeometry(0.066, 0.004, 3, 16), { p: [0, 1.16, 0.026], r: [Math.PI / 2 - 0.55, 0, 0] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.008, 0.03, 0.006), { p: [0, 1.1, 0.12] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.021, 0.0068, 0.006), { p: [0, 1.107, 0.12] })],
    ...himHair(head),
  ];

  const arm = (side) => [
    // Short sleeve over the shoulder, then a soft arm and a round hand.
    [L.shirt, 'cloth', put(sphere(0.066, 10, 8), { p: [side * 0.004, -0.005, 0], s: [1, 0.95, 0.95] })],
    [L.shirt, 'cloth', put(cyl(0.068, 0.064, 0.17), { p: [side * 0.004, -0.08, 0] })],
    [L.skin, 'skin', put(new THREE.CapsuleGeometry(0.042, 0.28, 3, 8), { p: [0, -0.31, 0] })],
    [L.skin, 'skin', put(sphere(0.046, 10, 8), { p: [0, -0.515, 0.005], s: [0.9, 1.1, 1] })],
  ];

  const leg = () => [
    [L.jeans, 'cloth', put(cyl(0.078, 0.07, 0.35, 10), { p: [0, -0.165, 0] })],
    [L.jeans, 'cloth', put(cyl(0.07, 0.064, 0.28, 10), { p: [0, -0.47, 0] })],
    // Round sneaker.
    [L.white, 'cloth', put(new THREE.CapsuleGeometry(0.052, 0.14, 3, 8), { p: [0, -0.617, 0.04], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.82] })],
  ];

  return {
    body: build(body),
    armL: build(arm(-1)), armR: build(arm(1)),
    legL: build(leg()), legR: build(leg()),
  };
}

// Dot eyes, straight brows, small nose, thin mustache, chin stubble and a
// little warmth in the cheeks.
function face() {
  const out = [];
  for (const side of [1, -1]) {
    const x = side * 0.046;
    const ry = side * 0.4;
    out.push([L.eyes, 'dark', put(sphere(1, 10, 8), { p: [x, 1.325, 0.111], r: [0, ry, 0], s: [0.01, 0.0125, 0.006] })]);
    out.push([L.hair, 'hair', put(new THREE.BoxGeometry(0.036, 0.0085, 0.009), { p: [x, 1.356, 0.108], r: [0, ry, side * -0.06] })]);
    out.push([L.blush, { roughness: 0.8, glow: 0.25 }, put(sphere(0.019, 10, 6), { p: [side * 0.072, 1.29, 0.094], r: [0, side * 0.66, 0], s: [1, 0.6, 0.2] })]);
  }
  out.push([L.skin, 'skin', put(sphere(0.012, 8, 6), { p: [0, 1.302, 0.118], s: [0.9, 1, 0.9] })]);
  out.push([L.lips, 'skin', put(new THREE.TorusGeometry(0.013, 0.004, 4, 12, 1.5).rotateZ(-Math.PI / 2 - 0.75), { p: [0, 1.262, 0.11], s: [1, 0.7, 0.6] })]);
  out.push([L.stubble, 'skin', put(sphere(0.02, 8, 4), { p: [0, 1.27, 0.112], s: [1.3, 0.18, 0.35] })]);
  out.push([L.stubble, 'skin', put(sphere(0.026, 8, 6), { p: [0, 1.222, 0.086], s: [0.8, 0.35, 0.4] })]);
  return out;
}

// Curly mushroom top: a dark shell for volume, round curls over it that
// stand out at the edge, and short faded hair on the sides.
function himHair(head) {
  const [sx, sy, sz] = head.s;
  const out = [];
  out.push([L.fade, 'hair', put(sphere(1, 16, 10, Math.PI / 2 + 1.0, Math.PI * 2 - 2.0, Math.PI * 0.22, Math.PI * 0.4), {
    p: [0, head.y - 0.004, -0.006], s: [sx * 1.06, sy * 1.04, sz * 1.06],
  })]);
  out.push([L.hair, 'hair', put(sphere(1, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.4), {
    p: [0, head.y + 0.01, -0.004], s: [sx * 1.11, sy * 1.08, sz * 1.11],
  })]);
  const rng = makeRng(5);
  const n = 130;
  for (let i = 0; i < n; i++) {
    const a = i * 2.399963;
    const u = (i + 0.5) / n;
    const front = Math.max(0, Math.cos(a));
    const back = Math.max(0, -Math.cos(a));
    const maxT = Math.PI * (0.37 - 0.04 * front + 0.03 * back);
    const t = Math.acos(1 - u * (1 - Math.cos(maxT)));
    const lift = 1.12 + 0.11 * (t / maxT);
    const x = Math.sin(t) * Math.sin(a) * sx * lift;
    const y = Math.cos(t) * sy * lift + 0.02;
    const z = Math.sin(t) * Math.cos(a) * sz * lift;
    const r = 0.025 + rng() * 0.013;
    out.push([L.hair, 'hairCurl', put(new THREE.DodecahedronGeometry(r, 0), {
      p: [x, head.y + y, z - 0.004], r: [rng() * 3, rng() * 3, 0],
    })]);
  }
  return out;
}
