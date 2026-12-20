// Him on the pickleball court: dark crew-neck tee, black athletic shorts
// with a white side stripe, white socks and sneakers, a tan backpack with a
// paddle peeking out, gold chain with a cross, curly mushroom top with a
// low taper fade.
import { THREE, put, sphere, cyl, lathe, build, makeRng } from '../kit.js';

const L = {
  skin: '#c08867',
  hair: '#141010', // black curls
  fade: '#45373a', // short faded sides, brows
  stubble: '#7a5443',
  eyes: '#1a1210',
  lips: '#9c5d4a',
  tee: '#2b2c33', // dark charcoal
  shorts: '#19191e', // black
  white: '#efebe6', // sneakers, socks, stripe, studs
  gold: '#d9b25c',
  pack: '#8a7154', // tan canvas backpack
  paddle: '#3566c2', // blue paddle
};

export default {
  who: 'him',
  label: 'Court day: dark tee, shorts, backpack with a paddle',
  dims: {
    height: 1.83,
    shoulder: [0.218, 1.39],
    hip: [0.1, 0.93],
    handDrop: 0.67,
    armRest: 0.1,
    legs: 'swing',
  },
  build: buildHim,
};

function buildHim() {
  const head = { y: 1.655, s: [0.105, 0.119, 0.116] };

  const body = [
    // Seat of the shorts.
    [L.shorts, 'cloth', put(lathe([[0.152, 0.82], [0.164, 0.9], [0.16, 1.0]], 12), { s: [1, 1, 0.72] })],
    // Tee: broad chest, narrower waist, untucked; crew neck.
    [L.tee, 'cloth', put(lathe([
      [0.17, 0.93], [0.167, 1.04], [0.174, 1.14], [0.197, 1.26], [0.206, 1.35],
      [0.19, 1.41], [0.155, 1.45], [0.1, 1.48], [0.072, 1.493],
    ], 14), { s: [1.08, 1, 0.7] })],
    [L.tee, 'cloth', put(lathe([[0.075, 1.485], [0.07, 1.505]], 12), { s: [1.02, 1, 0.95] })],
    // Neck.
    [L.skin, 'skin', put(cyl(0.058, 0.064, 0.15), { p: [0, 1.535, 0] })],
    // Head: cranium plus a firmer jaw.
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, head.y, 0], s: head.s })],
    [L.skin, 'skin', put(sphere(0.085, 12, 8), { p: [0, 1.6, 0.02], s: [1, 0.95, 1.05] })],
    // Ears and stud earrings.
    [L.skin, 'skin', put(sphere(0.028, 8, 6), { p: [0.104, 1.652, 0], s: [0.45, 1, 0.8] })],
    [L.skin, 'skin', put(sphere(0.028, 8, 6), { p: [-0.104, 1.652, 0], s: [0.45, 1, 0.8] })],
    [L.white, 'cloth', put(sphere(0.008, 6, 4), { p: [0.112, 1.626, 0.006] })],
    [L.white, 'cloth', put(sphere(0.008, 6, 4), { p: [-0.112, 1.626, 0.006] })],
    // Face.
    [L.eyes, 'dark', put(sphere(0.0125, 8, 6), { p: [0.038, 1.668, 0.104], s: [1.2, 0.8, 0.5] })],
    [L.eyes, 'dark', put(sphere(0.0125, 8, 6), { p: [-0.038, 1.668, 0.104], s: [1.2, 0.8, 0.5] })],
    [L.fade, 'hair', put(new THREE.BoxGeometry(0.038, 0.0075, 0.01), { p: [0.04, 1.693, 0.101], r: [0, 0.25, -0.06] })],
    [L.fade, 'hair', put(new THREE.BoxGeometry(0.038, 0.0075, 0.01), { p: [-0.04, 1.693, 0.101], r: [0, -0.25, 0.06] })],
    [L.skin, 'skin', put(sphere(0.014, 8, 6), { p: [0, 1.64, 0.113], s: [0.85, 1.3, 0.95] })],
    [L.lips, 'skin', put(sphere(0.02, 8, 6), { p: [0, 1.598, 0.103], s: [1.3, 0.38, 0.45] })],
    // Thin mustache and chin stubble.
    [L.stubble, 'skin', put(sphere(0.022, 8, 4), { p: [0, 1.613, 0.106], s: [1.35, 0.2, 0.35] })],
    [L.stubble, 'skin', put(sphere(0.03, 8, 6), { p: [0, 1.563, 0.093], s: [0.75, 0.3, 0.4] })],
    // Gold chain with a small cross, over the tee.
    [L.gold, 'gold', put(new THREE.TorusGeometry(0.078, 0.0045, 3, 16), { p: [0, 1.47, 0.026], r: [Math.PI / 2 - 0.55, 0, 0] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.008, 0.032, 0.006), { p: [0, 1.405, 0.135] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.022, 0.007, 0.006), { p: [0, 1.412, 0.135] })],
    ...backpack(),
    ...himHair(head),
  ];

  const arm = (side) => [
    // Short sleeve over the shoulder, then the arm and a hand.
    [L.tee, 'cloth', put(sphere(0.066, 10, 8), { p: [side * 0.004, -0.005, 0], s: [1, 0.95, 0.95] })],
    [L.tee, 'cloth', put(cyl(0.071, 0.068, 0.2), { p: [side * 0.004, -0.09, 0] })],
    [L.skin, 'skin', put(cyl(0.058, 0.042, 0.5, 8), { p: [0, -0.4, 0] })],
    [L.skin, 'skin', put(sphere(0.045, 8, 6), { p: [0, -0.67, 0.005], s: [0.75, 1.3, 1] })],
  ];

  const leg = (side) => [
    // Loose shorts to just above the knee, with a white side stripe.
    [L.shorts, 'cloth', put(cyl(0.094, 0.089, 0.42, 10), { p: [0, -0.18, 0] })],
    [L.white, 'cloth', put(new THREE.BoxGeometry(0.012, 0.4, 0.018), { p: [side * 0.092, -0.18, 0] })],
    // Knee and calf.
    [L.skin, 'skin', put(lathe([[0.05, -0.52], [0.058, -0.46], [0.066, -0.38]], 10))],
    [L.skin, 'skin', put(lathe([[0.036, -0.84], [0.04, -0.78], [0.052, -0.68], [0.058, -0.6], [0.05, -0.52]], 10))],
    // Socks and sneakers.
    [L.white, 'cloth', put(cyl(0.042, 0.04, 0.07, 9), { p: [0, -0.83, 0] })],
    [L.white, 'cloth', put(new THREE.CapsuleGeometry(0.05, 0.17, 3, 8), { p: [0, -0.885, 0.045], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.82] })],
  ];

  return {
    body: build(body),
    armL: build(arm(-1)), armR: build(arm(1)),
    legL: build(leg(-1)), legR: build(leg(1)),
  };
}

// Tan backpack on both shoulders, a front pocket, and a paddle in the top.
function backpack() {
  const out = [];
  const z = -0.215; // middle of the bag, behind the back
  out.push([L.pack, 'cloth', put(new THREE.BoxGeometry(0.3, 0.32, 0.13), { p: [0, 1.2, z] })]);
  out.push([L.pack, 'cloth', put(new THREE.CylinderGeometry(0.065, 0.065, 0.3, 10), { p: [0, 1.36, z], r: [0, 0, Math.PI / 2] })]);
  out.push([L.pack, 'cloth', put(new THREE.BoxGeometry(0.22, 0.15, 0.04), { p: [0, 1.13, z - 0.08] })]);
  // Straps over the shoulders and down the chest.
  for (const side of [1, -1]) {
    out.push([L.pack, 'cloth', put(new THREE.TorusGeometry(0.14, 0.007, 4, 12, Math.PI), {
      p: [side * 0.122, 1.338, 0], r: [0, Math.PI / 2, 0], s: [1, 1, 3],
    })]);
    out.push([L.pack, 'cloth', put(new THREE.BoxGeometry(0.04, 0.24, 0.014), {
      p: [side * 0.132, 1.225, 0.128], r: [0.16, 0, side * 0.12],
    })]);
  }
  // Paddle face peeking out of the top.
  out.push([L.paddle, { roughness: 0.5, glow: 0.2 }, put(new THREE.CylinderGeometry(0.075, 0.075, 0.014, 14), {
    p: [0.07, 1.385, z + 0.012], r: [Math.PI / 2, 0, -0.18], s: [0.9, 1, 1.12],
  })]);
  return out;
}

// Curly mushroom top: a dark shell for volume, many round curls over it
// that reach down over the forehead, and short faded hair on the sides.
function himHair(head) {
  const [sx, sy, sz] = head.s;
  const out = [];
  // Faded sides and back, open at the face.
  out.push([L.fade, 'hair', put(sphere(1, 16, 10, Math.PI / 2 + 0.85, Math.PI * 2 - 1.7, Math.PI * 0.22, Math.PI * 0.4), {
    p: [0, head.y - 0.004, -0.004], s: [sx * 1.04, sy * 1.03, sz * 1.04],
  })]);
  // Volume under the curls.
  out.push([L.hair, 'hair', put(sphere(1, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.4), {
    p: [0, head.y + 0.01, -0.004], s: [sx * 1.1, sy * 1.06, sz * 1.1],
  })]);
  const rng = makeRng(7);
  const n = 150;
  for (let i = 0; i < n; i++) {
    const a = i * 2.399963;
    const u = (i + 0.5) / n;
    const front = Math.max(0, Math.cos(a)); // 1 at the forehead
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
