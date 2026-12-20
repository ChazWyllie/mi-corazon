// Him as a chibi, a head taller than her chibi: big round head, small
// sturdy body, shiny eyes. Black shirt with an open collar, light jeans,
// chunky white sneakers, gold chain with a cross, stud earrings, curly
// mushroom top with a low taper fade.
import { THREE, put, sphere, cyl, lathe, build, makeRng } from '../kit.js';

const L = {
  skin: '#c48c6b',
  hair: '#161112', // black curls
  fade: '#4a3b3e', // short faded sides
  stubble: '#7a5443',
  iris: '#5a3420',
  pupil: '#1a1210',
  shine: '#ffffff', // eye shine, stud earrings
  blush: '#d9806b',
  lips: '#9c5d4a',
  shirt: '#1e1d23', // black
  jeans: '#8aa6ca', // light wash
  white: '#efebe6', // sneakers
  gold: '#d9b25c',
};

export default {
  who: 'him',
  label: 'Chibi: black shirt, light jeans, curly mushroom fade',
  dims: {
    height: 1.26,
    shoulder: [0.165, 0.8],
    hip: [0.07, 0.44],
    handDrop: 0.456,
    armRest: 0.2,
    legs: 'swing',
  },
  build: buildHim,
};

const arc = (r, tube, len, down = false) => {
  const g = new THREE.TorusGeometry(r, tube, 4, 12, len);
  g.rotateZ((down ? -Math.PI / 2 : Math.PI / 2) - len / 2);
  return g;
};

const LIFT = 0.08;

function buildHim() {
  const head = { y: 0.93, s: [0.158, 0.158, 0.15] };

  const body = [
    // Hips and seat of the jeans.
    [L.jeans, 'cloth', put(lathe([[0.125, 0.33], [0.135, 0.37], [0.13, 0.44]], 12), { s: [1, 1, 0.78] })],
    // Shirt: chest a little broader than the waist, untucked.
    [L.shirt, 'cloth', put(lathe([
      [0.138, 0.4], [0.137, 0.47], [0.146, 0.56], [0.16, 0.65], [0.16, 0.695],
      [0.13, 0.735], [0.078, 0.762], [0.05, 0.77],
    ], 14), { s: [1.05, 1, 0.76] })],
    // Open collar.
    [L.skin, 'skin', put(new THREE.ConeGeometry(0.036, 0.075, 3), { p: [0, 0.728, 0.104], r: [0, 0, Math.PI], s: [1, 1, 0.35] })],
    [L.shirt, 'cloth', put(lathe([[0.062, 0.752], [0.054, 0.785]], 12, 0.55, Math.PI * 2 - 1.1))],
    // Neck.
    [L.skin, 'skin', put(cyl(0.044, 0.048, 0.07), { p: [0, 0.78, 0] })],
    // Big round head with a slightly firmer jaw than hers.
    [L.skin, 'skin', put(lathe([
      [0.001, 0.772], [0.07, 0.777], [0.115, 0.797], [0.144, 0.83], [0.158, 0.875],
      [0.161, 0.93], [0.154, 0.99], [0.131, 1.04], [0.087, 1.073], [0.001, 1.087],
    ], 18), { s: [1, 1, 0.94] })],
    // Ears and stud earrings.
    [L.skin, 'skin', put(sphere(0.03, 8, 6), { p: [0.158, 0.915, 0], s: [0.45, 1, 0.8] })],
    [L.skin, 'skin', put(sphere(0.03, 8, 6), { p: [-0.158, 0.915, 0], s: [0.45, 1, 0.8] })],
    [L.shine, { roughness: 0.3, glow: 0.9 }, put(sphere(0.008, 6, 4), { p: [0.166, 0.89, 0.006] })],
    [L.shine, { roughness: 0.3, glow: 0.9 }, put(sphere(0.008, 6, 4), { p: [-0.166, 0.89, 0.006] })],
    ...face(),
    // Gold chain with a small cross.
    [L.gold, 'gold', put(new THREE.TorusGeometry(0.06, 0.0038, 3, 16), { p: [0, 0.75, 0.025], r: [Math.PI / 2 - 0.55, 0, 0] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.008, 0.028, 0.006), { p: [0, 0.697, 0.118] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.02, 0.0065, 0.006), { p: [0, 0.703, 0.118] })],
    ...himHair(head),
  ];
  // Everything above was drawn for 0.36 m legs; lift it onto 0.44 m legs.
  for (const piece of body) piece[2].translate(0, LIFT, 0);

  const arm = (side) => [
    // Short sleeve over the shoulder, then the arm and a hand.
    [L.shirt, 'cloth', put(sphere(0.058, 10, 8), { p: [side * 0.004, -0.005, 0], s: [1, 0.95, 0.95] })],
    [L.shirt, 'cloth', put(cyl(0.06, 0.057, 0.13), { p: [side * 0.004, -0.06, 0] })],
    [L.skin, 'skin', put(cyl(0.045, 0.036, 0.32, 8), { p: [0, -0.275, 0] })],
    [L.skin, 'skin', put(sphere(0.042, 10, 8), { p: [0, -0.456, 0.004], s: [0.9, 1.05, 0.95] })],
  ];

  const leg = () => [
    [L.jeans, 'cloth', put(cyl(0.072, 0.062, 0.39, 9), { p: [0, -0.19, 0] })],
    // Chunky sneaker.
    [L.white, 'cloth', put(new THREE.CapsuleGeometry(0.048, 0.1, 3, 8), { p: [0, -0.4, 0.04], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.82] })],
  ];

  return {
    body: build(body),
    armL: build(arm(-1)), armR: build(arm(1)),
    legL: build(leg()), legR: build(leg()),
  };
}

// Shiny eyes a bit narrower than hers, straight brows, small nose, thin
// mustache, chin stubble, a little blush.
function face() {
  const out = [];
  for (const side of [1, -1]) {
    const x = side * 0.06;
    const ry = side * 0.42;
    out.push([L.iris, { roughness: 0.35, glow: 0.3 }, put(sphere(1, 12, 10), { p: [x, 0.912, 0.137], r: [0, ry, 0], s: [0.02, 0.023, 0.01] })]);
    out.push([L.pupil, 'dark', put(sphere(1, 10, 8), { p: [x, 0.915, 0.141], r: [0, ry, 0], s: [0.012, 0.015, 0.007] })]);
    out.push([L.shine, { roughness: 0.3, glow: 0.9 }, put(sphere(0.0065, 8, 6), { p: [x + side * 0.007, 0.921, 0.146], s: [1, 1, 0.5] })]);
    out.push([L.pupil, 'dark', put(arc(0.022, 0.003, 2.0), { p: [x, 0.912, 0.14], r: [0, ry, 0], s: [1, 1.05, 0.6] })]);
    out.push([L.hair, 'hair', put(new THREE.BoxGeometry(0.046, 0.009, 0.01), { p: [x, 0.952, 0.136], r: [0, ry, side * -0.06] })]);
    out.push([L.blush, { roughness: 0.8, glow: 0.25 }, put(sphere(0.024, 10, 6), { p: [side * 0.09, 0.877, 0.118], r: [0, side * 0.68, 0], s: [1, 0.55, 0.2] })]);
  }
  out.push([L.skin, 'skin', put(sphere(0.012, 8, 6), { p: [0, 0.886, 0.15], s: [0.9, 1, 0.9] })]);
  out.push([L.lips, 'skin', put(arc(0.016, 0.0045, 1.5, true), { p: [0, 0.857, 0.14], s: [1, 0.7, 0.6] })]);
  out.push([L.stubble, 'skin', put(sphere(0.022, 8, 4), { p: [0, 0.858, 0.141], s: [1.3, 0.18, 0.35] })]);
  out.push([L.stubble, 'skin', put(sphere(0.03, 8, 6), { p: [0, 0.808, 0.113], s: [0.8, 0.35, 0.4] })]);
  return out;
}

// Curly mushroom top: a dark shell for volume, many round curls over it
// that stand out at the edge, and short faded hair on the sides.
function himHair(head) {
  const [sx, sy, sz] = head.s;
  const out = [];
  out.push([L.fade, 'hair', put(sphere(1, 16, 10, Math.PI / 2 + 1.0, Math.PI * 2 - 2.0, Math.PI * 0.22, Math.PI * 0.4), {
    p: [0, head.y - 0.004, -0.006], s: [sx * 1.06, sy * 1.04, sz * 1.06],
  })]);
  out.push([L.hair, 'hair', put(sphere(1, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.4), {
    p: [0, head.y + 0.012, -0.004], s: [sx * 1.12, sy * 1.1, sz * 1.12],
  })]);
  const rng = makeRng(11);
  const n = 120;
  for (let i = 0; i < n; i++) {
    const a = i * 2.399963;
    const u = (i + 0.5) / n;
    const front = Math.max(0, Math.cos(a));
    const back = Math.max(0, -Math.cos(a));
    const maxT = Math.PI * (0.37 - 0.04 * front + 0.03 * back);
    const t = Math.acos(1 - u * (1 - Math.cos(maxT)));
    const lift = 1.13 + 0.12 * (t / maxT);
    const x = Math.sin(t) * Math.sin(a) * sx * lift;
    const y = Math.cos(t) * sy * lift + 0.024;
    const z = Math.sin(t) * Math.cos(a) * sz * lift;
    const r = 0.03 + rng() * 0.015;
    out.push([L.hair, 'hairCurl', put(new THREE.DodecahedronGeometry(r, 0), {
      p: [x, head.y + y, z - 0.004], r: [rng() * 3, rng() * 3, 0],
    })]);
  }
  return out;
}
