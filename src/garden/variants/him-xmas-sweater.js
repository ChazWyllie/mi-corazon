// Him by the Christmas tree: chunky teal-green knit crewneck that matches
// hers, black pants, dark shoes, stud earrings, curly mushroom top with a
// low taper fade.
import { THREE, put, sphere, cyl, lathe, build, makeRng } from '../kit.js';

const L = {
  skin: '#c08867',
  hair: '#141010', // black curls
  fade: '#45373a', // short faded sides
  stubble: '#7a5443',
  eyes: '#1a1210',
  lips: '#9c5d4a',
  knit: '#1f8274', // teal green, same as hers
  rib: '#1a7266',
  cream: '#efe3c4', // small chest graphic, stud earrings
  pants: '#26252c', // black
  shoes: '#1c1416',
};

// Knit profile [radius, y]: every other ring sits a little out, which the
// faceted knit finish turns into chunky rows.
function knitProfile() {
  const base = [
    [0.18, 0.86], [0.182, 0.92], [0.184, 1.0], [0.188, 1.08], [0.198, 1.17],
    [0.21, 1.26], [0.216, 1.33], [0.208, 1.38], [0.18, 1.425], [0.13, 1.465],
    [0.085, 1.49],
  ];
  const out = [];
  for (let i = 0; i < base.length - 1; i++) {
    const [r0, y0] = base[i];
    const [r1, y1] = base[i + 1];
    out.push([r0, y0]);
    if (i > 0 && i < base.length - 4) out.push([(r0 + r1) / 2 + 0.006, (y0 + y1) / 2]);
  }
  out.push(base[base.length - 1]);
  return out;
}

export default {
  who: 'him',
  label: 'Christmas: teal chunky knit sweater, black pants',
  dims: {
    height: 1.83,
    shoulder: [0.218, 1.39],
    hip: [0.1, 0.93],
    handDrop: 0.67,
    armRest: 0.11, // the knit sleeves are a bit fuller
    legs: 'swing',
  },
  build: buildHim,
};

function buildHim() {
  const head = { y: 1.655, s: [0.105, 0.119, 0.116] };
  const SQ = 0.7;

  const body = [
    // Hips and seat of the pants.
    [L.pants, 'cloth', put(lathe([[0.15, 0.84], [0.162, 0.9], [0.158, 0.98]], 12), { s: [1, 1, 0.72] })],
    // Chunky knit sweater with ribbed hem and crew collar.
    [L.knit, 'knit', put(lathe(knitProfile(), 16), { s: [1.06, 1, SQ] })],
    [L.rib, 'knit', put(cyl(0.184, 0.182, 0.06, 16), { p: [0, 0.885, 0], s: [1.06, 1, SQ] })],
    [L.rib, 'knit', put(new THREE.TorusGeometry(0.076, 0.016, 5, 16), { p: [0, 1.49, 0], r: [Math.PI / 2, 0, 0], s: [1.02, 0.84, 1] })],
    // Neck.
    [L.skin, 'skin', put(cyl(0.058, 0.064, 0.15), { p: [0, 1.545, 0] })],
    // Head: cranium plus a firmer jaw.
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, head.y, 0], s: head.s })],
    [L.skin, 'skin', put(sphere(0.085, 12, 8), { p: [0, 1.6, 0.02], s: [1, 0.95, 1.05] })],
    // Ears and stud earrings.
    [L.skin, 'skin', put(sphere(0.028, 8, 6), { p: [0.104, 1.652, 0], s: [0.45, 1, 0.8] })],
    [L.skin, 'skin', put(sphere(0.028, 8, 6), { p: [-0.104, 1.652, 0], s: [0.45, 1, 0.8] })],
    [L.cream, 'silver', put(sphere(0.008, 6, 4), { p: [0.112, 1.626, 0.006] })],
    [L.cream, 'silver', put(sphere(0.008, 6, 4), { p: [-0.112, 1.626, 0.006] })],
    // Face.
    [L.eyes, 'dark', put(sphere(0.0115, 8, 6), { p: [0.038, 1.668, 0.104], s: [1.2, 0.78, 0.5] })],
    [L.eyes, 'dark', put(sphere(0.0115, 8, 6), { p: [-0.038, 1.668, 0.104], s: [1.2, 0.78, 0.5] })],
    [L.cream, 'knit', put(sphere(0.0028, 5, 4), { p: [0.041, 1.671, 0.109] })],
    [L.cream, 'knit', put(sphere(0.0028, 5, 4), { p: [-0.035, 1.671, 0.109] })],
    [L.hair, 'hair', put(new THREE.BoxGeometry(0.038, 0.0075, 0.01), { p: [0.04, 1.693, 0.101], r: [0, 0.25, -0.06] })],
    [L.hair, 'hair', put(new THREE.BoxGeometry(0.038, 0.0075, 0.01), { p: [-0.04, 1.693, 0.101], r: [0, -0.25, 0.06] })],
    [L.skin, 'skin', put(sphere(0.014, 8, 6), { p: [0, 1.64, 0.113], s: [0.85, 1.3, 0.95] })],
    [L.lips, 'skin', put(sphere(0.02, 8, 6), { p: [0, 1.598, 0.103], s: [1.3, 0.38, 0.45] })],
    // Thin mustache and chin stubble.
    [L.stubble, 'skin', put(sphere(0.022, 8, 4), { p: [0, 1.613, 0.106], s: [1.35, 0.2, 0.35] })],
    [L.stubble, 'skin', put(sphere(0.03, 8, 6), { p: [0, 1.563, 0.093], s: [0.75, 0.3, 0.4] })],
    ...gondola(SQ),
    ...himHair(head),
  ];

  const arm = (side) => [
    // Full knit sleeve to the wrist, a ribbed cuff, then the hand.
    [L.knit, 'knit', put(sphere(0.072, 10, 8), { p: [side * 0.004, -0.005, 0] })],
    [L.knit, 'knit', put(cyl(0.072, 0.06, 0.3, 10), { p: [side * 0.004, -0.15, 0] })],
    [L.knit, 'knit', put(cyl(0.06, 0.056, 0.28, 10), { p: [0, -0.44, 0] })],
    [L.rib, 'knit', put(cyl(0.05, 0.054, 0.05, 10), { p: [0, -0.6, 0] })],
    [L.skin, 'skin', put(cyl(0.042, 0.042, 0.04, 8), { p: [0, -0.63, 0] })],
    [L.skin, 'skin', put(sphere(0.045, 8, 6), { p: [0, -0.67, 0.005], s: [0.75, 1.3, 1] })],
  ];

  const leg = () => [
    [L.pants, 'cloth', put(cyl(0.088, 0.068, 0.47, 9), { p: [0, -0.22, 0] })],
    [L.pants, 'cloth', put(cyl(0.068, 0.058, 0.42, 9), { p: [0, -0.66, 0] })],
    // Dark shoe.
    [L.shoes, 'leather', put(new THREE.CapsuleGeometry(0.05, 0.17, 3, 8), { p: [0, -0.885, 0.045], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.8] })],
  ];

  return {
    body: build(body),
    armL: build(arm(-1)), armR: build(arm(1)),
    legL: build(leg()), legR: build(leg()),
  };
}

// Small cream gondola on the chest, like the one on her sweater.
function gondola(sq) {
  const z = 0.214 * sq + 0.006; // front of the chest near y = 1.28
  const out = [];
  for (let i = -2; i <= 2; i++) {
    out.push([L.cream, 'knit', put(sphere(0.005, 5, 4), { p: [i * 0.019, 1.33 - Math.abs(i) * 0.004, z - Math.abs(i) * 0.003], s: [1, 1, 0.5] })]);
  }
  out.push([L.cream, 'knit', put(new THREE.BoxGeometry(0.09, 0.004, 0.004), { p: [0, 1.3, z], r: [0, 0, 0.22] })]);
  out.push([L.cream, 'knit', put(new THREE.BoxGeometry(0.005, 0.02, 0.004), { p: [0.002, 1.286, z] })]);
  out.push([L.cream, 'knit', put(new THREE.BoxGeometry(0.05, 0.03, 0.005), { p: [0.002, 1.262, z] })]);
  out.push([L.rib, 'knit', put(new THREE.BoxGeometry(0.038, 0.01, 0.004), { p: [0.002, 1.266, z + 0.002] })]);
  out.push([L.cream, 'knit', put(new THREE.BoxGeometry(0.08, 0.007, 0.004), { p: [0, 1.225, z - 0.002], r: [0, 0, -0.08] })]);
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
    // Even spread over the cap (golden angle). The fringe stops above the
    // brows; the edge stands out a little, like a mushroom cut.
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
