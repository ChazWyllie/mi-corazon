// Him on a warm night out: loose cream short-sleeve button shirt with
// embroidered panels, untucked, dark grey jeans, white sneakers, gold chain
// with a cross, stud earrings, curly mushroom top with a low taper fade.
import { THREE, put, sphere, cyl, lathe, build, makeRng } from '../kit.js';

const L = {
  skin: '#c08867',
  hair: '#141010', // black curls
  fade: '#45373a', // short faded sides
  stubble: '#7a5443',
  eyes: '#1a1210',
  lips: '#9c5d4a',
  shirt: '#f1e8d8', // cream white
  panel: '#ddd2bf', // embroidered panels and placket
  jeans: '#5c5a64', // dark grey
  white: '#efebe6', // sneakers, earrings, eye glints
  gold: '#d9b25c',
};

export default {
  who: 'him',
  label: 'Street night: loose white shirt, dark grey jeans',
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

// Loose shirt profile: roomy through the waist, hem flared a little.
const SHIRT = [
  [0.188, 0.86], [0.18, 0.95], [0.181, 1.05], [0.19, 1.15], [0.202, 1.26], [0.21, 1.35],
  [0.192, 1.41], [0.155, 1.45], [0.095, 1.485], [0.065, 1.5],
];

function buildHim() {
  const head = { y: 1.655, s: [0.105, 0.119, 0.116] };
  const panelProfile = SHIRT.filter(([, y]) => y <= 1.36).map(([r, y]) => [r * 1.012, y]);
  const panel = (a, w) => [L.panel, 'cloth', put(lathe(panelProfile, 2, a, w), { s: [1.08, 1, 0.74] })];

  const body = [
    // Hips and seat of the jeans.
    [L.jeans, 'denim', put(lathe([[0.155, 0.84], [0.166, 0.9], [0.16, 1.0]], 12), { s: [1, 1, 0.74] })],
    // Loose shirt, untucked.
    [L.shirt, 'cloth', put(lathe(SHIRT, 16), { s: [1.08, 1, 0.74] })],
    // Embroidered panels front and back, and the button placket.
    panel(0.24, 0.26), panel(-0.5, 0.26), panel(Math.PI - 0.5, 0.26), panel(Math.PI + 0.24, 0.26),
    [L.panel, 'cloth', put(new THREE.BoxGeometry(0.018, 0.5, 0.006), { p: [0, 1.135, 0.143], r: [0.042, 0, 0] })],
    // Open collar: a V of skin at the front.
    [L.skin, 'skin', put(new THREE.ConeGeometry(0.045, 0.11, 3), { p: [0, 1.445, 0.12], r: [0, 0, Math.PI], s: [1, 1, 0.35] })],
    [L.shirt, 'cloth', put(lathe([[0.086, 1.47], [0.074, 1.515]], 12, 0.55, Math.PI * 2 - 1.1))],
    // Neck.
    [L.skin, 'skin', put(cyl(0.058, 0.064, 0.15), { p: [0, 1.535, 0] })],
    ...himHead(head),
    // Gold chain with a small cross.
    [L.gold, 'gold', put(new THREE.TorusGeometry(0.075, 0.0045, 3, 16), { p: [0, 1.47, 0.03], r: [Math.PI / 2 - 0.55, 0, 0] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.008, 0.032, 0.006), { p: [0, 1.405, 0.132] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.022, 0.007, 0.006), { p: [0, 1.412, 0.132] })],
    ...himHair(head),
  ];

  const arm = (side) => [
    // Roomy short sleeve, then the arm and a hand.
    [L.shirt, 'cloth', put(sphere(0.07, 10, 8), { p: [side * 0.004, -0.005, 0], s: [1, 0.95, 0.95] })],
    [L.shirt, 'cloth', put(cyl(0.074, 0.078, 0.22), { p: [side * 0.006, -0.1, 0] })],
    [L.skin, 'skin', put(cyl(0.056, 0.042, 0.5, 8), { p: [0, -0.4, 0] })],
    [L.skin, 'skin', put(sphere(0.045, 8, 6), { p: [0, -0.67, 0.005], s: [0.75, 1.3, 1] })],
  ];

  const leg = () => [
    // Relaxed straight leg, a little stacked at the hem.
    [L.jeans, 'denim', put(cyl(0.09, 0.077, 0.47, 9), { p: [0, -0.22, 0] })],
    [L.jeans, 'denim', put(cyl(0.077, 0.075, 0.38, 9), { p: [0, -0.64, 0] })],
    [L.jeans, 'denim', put(cyl(0.08, 0.079, 0.05, 9), { p: [0, -0.84, 0] })],
    [L.white, 'cloth', put(new THREE.CapsuleGeometry(0.05, 0.17, 3, 8), { p: [0, -0.885, 0.045], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.82] })],
  ];

  return {
    body: build(body),
    armL: build(arm(-1)), armR: build(arm(1)),
    legL: build(leg()), legR: build(leg()),
  };
}

function himHead(head) {
  return [
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, head.y, 0], s: head.s })],
    [L.skin, 'skin', put(sphere(0.085, 12, 8), { p: [0, 1.6, 0.02], s: [1, 0.95, 1.05] })],
    // Ears and stud earrings.
    ...[1, -1].flatMap((sd) => [
      [L.skin, 'skin', put(sphere(0.028, 8, 6), { p: [sd * 0.104, 1.652, 0], s: [0.45, 1, 0.8] })],
      [L.white, 'gold', put(sphere(0.008, 6, 4), { p: [sd * 0.112, 1.626, 0.006] })],
      // Small eyes with a glint, and brows.
      [L.eyes, 'dark', put(sphere(0.0095, 8, 6), { p: [sd * 0.038, 1.668, 0.106], s: [1.25, 0.8, 0.5] })],
      [L.white, 'gold', put(sphere(0.003, 5, 4), { p: [sd * 0.038 + 0.004, 1.671, 0.109] })],
      [L.hair, 'hair', put(new THREE.BoxGeometry(0.036, 0.0075, 0.01), { p: [sd * 0.04, 1.693, 0.101], r: [0, sd * 0.25, -sd * 0.06] })],
    ]),
    [L.skin, 'skin', put(sphere(0.014, 8, 6), { p: [0, 1.64, 0.113], s: [0.85, 1.3, 0.95] })],
    [L.lips, 'skin', put(sphere(0.02, 8, 6), { p: [0, 1.598, 0.103], s: [1.3, 0.38, 0.45] })],
    // Thin mustache and chin stubble.
    [L.stubble, 'skin', put(sphere(0.022, 8, 4), { p: [0, 1.613, 0.106], s: [1.35, 0.2, 0.35] })],
    [L.stubble, 'skin', put(sphere(0.03, 8, 6), { p: [0, 1.563, 0.093], s: [0.75, 0.3, 0.4] })],
  ];
}

// Curly mushroom top over a dark shell, short faded sides.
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
