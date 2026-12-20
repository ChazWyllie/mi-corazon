// Her at the gym: light pink ribbed tank with thin straps, sage green bike
// shorts, white sneakers, long dark brown hair in a high ponytail.
import { THREE, put, sphere, cyl, lathe, build } from '../kit.js';

const L = {
  skin: '#dca184',
  blush: '#dd9c86',
  hair: '#4a2c21', // dark brown
  brows: '#3a2219',
  eyes: '#1b1210',
  lips: '#c2505f', // pink
  tank: '#f5c2bd', // light pink
  shorts: '#8fa86a', // sage green
  shoe: '#efebe6',
  gold: '#d9b25c',
};

export default {
  who: 'her',
  label: 'Gym: pink tank, sage bike shorts, dark brown ponytail',
  dims: {
    height: 1.61,
    shoulder: [0.148, 1.27],
    hip: [0.075, 0.82],
    handDrop: 0.585,
    armRest: 0.05,
    legs: 'swing',
  },
  build: buildHer,
};


function buildHer() {
  const head = { y: 1.5, s: [0.093, 0.108, 0.102] };

  const body = [
    // High-waisted bike shorts over the hips and seat.
    [L.shorts, 'cloth', put(lathe([
      [0.05, 0.765], [0.125, 0.78], [0.148, 0.82], [0.155, 0.87], [0.15, 0.92], [0.139, 0.96], [0.128, 1.0],
    ], 16), { s: [1, 1, 0.72] })],
    // Fitted tank: scoop neck in front, low armholes at the sides.
    [L.tank, 'cloth', put(cutLathe([
      [0.157, 0.93], [0.14, 0.98], [0.127, 1.03], [0.13, 1.09], [0.148, 1.15], [0.153, 1.19], [0.15, 1.23], [0.142, 1.26],
    ], 20, tankTop), { s: [1.02, 1, 0.74] })],
    // Thin straps over the shoulders.
    ...[1, -1].map((side) => [L.tank, 'cloth', strand([
      [side * 0.08, 1.195, 0.095], [side * 0.08, 1.25, 0.094], [side * 0.08, 1.3, 0.082], [side * 0.08, 1.35, 0],
      [side * 0.08, 1.3, -0.082], [side * 0.08, 1.25, -0.094], [side * 0.08, 1.21, -0.098],
    ], [[0, 0], [0.005, 0.01], [0.005, 0.99], [0, 1]], 5)]),
    // Shoulders and neck.
    [L.skin, 'skin', put(lathe([[0.13, 1.16], [0.142, 1.21], [0.15, 1.25], [0.13, 1.305], [0.07, 1.345], [0.044, 1.36]], 14), { s: [1.05, 1, 0.68] })],
    [L.skin, 'skin', put(cyl(0.04, 0.043, 0.13), { p: [0, 1.405, 0] })],
    // Head: rounder, softer jaw.
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, head.y, 0], s: head.s })],
    [L.skin, 'skin', put(sphere(0.078, 12, 8), { p: [0, 1.462, 0.015], s: [1, 0.95, 1.05] })],
    // Ears show with the hair pulled back; small gold studs.
    [L.skin, 'skin', put(sphere(0.024, 8, 6), { p: [0.091, 1.492, -0.004], s: [0.45, 1, 0.75] })],
    [L.skin, 'skin', put(sphere(0.024, 8, 6), { p: [-0.091, 1.492, -0.004], s: [0.45, 1, 0.75] })],
    [L.gold, 'gold', put(sphere(0.0055, 6, 4), { p: [0.096, 1.474, 0.002] })],
    [L.gold, 'gold', put(sphere(0.0055, 6, 4), { p: [-0.096, 1.474, 0.002] })],
    // Eyes with winged liner, arched brows, rosy cheeks, pink lips.
    [L.eyes, 'dark', put(sphere(0.0115, 8, 6), { p: [0.034, 1.508, 0.095], s: [1.25, 0.8, 0.5] })],
    [L.eyes, 'dark', put(sphere(0.0115, 8, 6), { p: [-0.034, 1.508, 0.095], s: [1.25, 0.8, 0.5] })],
    [L.eyes, 'dark', put(new THREE.BoxGeometry(0.014, 0.0035, 0.005), { p: [0.0485, 1.5125, 0.0885], r: [0, 0.5, 0.45] })],
    [L.eyes, 'dark', put(new THREE.BoxGeometry(0.014, 0.0035, 0.005), { p: [-0.0485, 1.5125, 0.0885], r: [0, -0.5, -0.45] })],
    [L.brows, 'hair', put(new THREE.BoxGeometry(0.032, 0.005, 0.006), { p: [0.036, 1.532, 0.091], r: [0, 0.3, -0.12] })],
    [L.brows, 'hair', put(new THREE.BoxGeometry(0.032, 0.005, 0.006), { p: [-0.036, 1.532, 0.091], r: [0, -0.3, 0.12] })],
    [L.blush, 'skin', put(sphere(0.012, 8, 6), { p: [0.052, 1.478, 0.08], r: [0, 0.6, 0], s: [1.35, 0.65, 0.3] })],
    [L.blush, 'skin', put(sphere(0.012, 8, 6), { p: [-0.052, 1.478, 0.08], r: [0, -0.6, 0], s: [1.35, 0.65, 0.3] })],
    [L.skin, 'skin', put(sphere(0.011, 8, 6), { p: [0, 1.479, 0.101], s: [0.9, 1.15, 1] })],
    [L.lips, 'skin', put(sphere(0.018, 10, 6), { p: [0, 1.445, 0.092], s: [1.25, 0.55, 0.55] })],
    ...ponytail(head),
  ];

  const arm = () => [
    [L.skin, 'skin', put(sphere(0.037, 10, 8))],
    [L.skin, 'skin', put(cyl(0.036, 0.028, 0.53, 8), { p: [0, -0.29, 0] })],
    [L.skin, 'skin', put(sphere(0.032, 8, 6), { p: [0, -0.585, 0.004], s: [0.75, 1.3, 0.95] })],
  ];

  const leg = () => [
    // Bike shorts to mid thigh.
    [L.shorts, 'cloth', put(cyl(0.08, 0.064, 0.27, 10), { p: [0, -0.095, 0] })],
    // Thigh, knee, calf.
    [L.skin, 'skin', put(cyl(0.063, 0.043, 0.2, 9), { p: [0, -0.31, 0] })],
    [L.skin, 'skin', put(sphere(0.041, 8, 6), { p: [0, -0.41, 0.002] })],
    [L.skin, 'skin', put(cyl(0.043, 0.027, 0.37, 9), { p: [0, -0.595, 0] })],
    // Ankle sock and sneaker.
    [L.shoe, 'cloth', put(cyl(0.031, 0.031, 0.035, 9), { p: [0, -0.755, 0] })],
    [L.shoe, 'cloth', put(new THREE.CapsuleGeometry(0.037, 0.12, 3, 8), { p: [0, -0.791, 0.035], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.78] })],
  ];

  return {
    body: build(body),
    armL: build(arm()), armR: build(arm()),
    legL: build(leg()), legR: build(leg()),
  };
}

// Tank top edge height by angle round the body (0 at the front).
function tankTop(phi) {
  const c = Math.cos(phi);
  const s = Math.abs(Math.sin(phi));
  return 1.238 - 0.05 * Math.max(0, c) ** 3 - 0.02 * Math.max(0, -c) ** 3 - 0.04 * s ** 8;
}

// A lathe whose top edge height depends on the angle round the body, for
// necklines and armholes. Points are [radius, y] from bottom to top.
function cutLathe(points, seg, top, rows = 14) {
  const rAt = (y) => {
    if (y <= points[0][1]) return points[0][0];
    for (let k = 1; k < points.length; k++) {
      const [r1, y1] = points[k];
      const [r0, y0] = points[k - 1];
      if (y <= y1) return r0 + (r1 - r0) * (y - y0) / (y1 - y0);
    }
    return points[points.length - 1][0];
  };
  const y0 = points[0][1];
  const yMax = points[points.length - 1][1];
  const pos = [];
  const nor = [];
  const idx = [];
  for (let i = 0; i <= seg; i++) {
    const phi = (i / seg) * Math.PI * 2;
    const yTop = Math.min(top(phi), yMax);
    const sx = Math.sin(phi);
    const cz = Math.cos(phi);
    for (let j = 0; j <= rows; j++) {
      const y = y0 + (yTop - y0) * (j / rows);
      const r = rAt(y);
      const dr = (rAt(y + 0.012) - rAt(y - 0.012)) / 0.024;
      const len = Math.hypot(1, dr);
      pos.push(r * sx, y, r * cz);
      nor.push(sx / len, -dr / len, cz / len);
    }
  }
  for (let i = 0; i < seg; i++) {
    for (let j = 0; j < rows; j++) {
      const a = i * (rows + 1) + j;
      const b = a + rows + 1;
      idx.push(a, b, a + 1, b + 1, a + 1, b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

// A round lock of hair bent along a curve. profile is [radius, t] with t
// from 0 at the root to 1 at the tip; flat widens it sideways.
function strand(points, profile, seg = 10, flat = 1) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  // Resample the profile so the lathe has enough rows to follow the curve.
  const rows = [];
  for (let k = 0; k <= 16; k++) {
    const t = k / 16;
    let j = 1;
    while (j < profile.length - 1 && profile[j][1] < t) j++;
    const [r0, t0] = profile[j - 1];
    const [r1, t1] = profile[j];
    rows.push([r0 + (r1 - r0) * Math.min(1, Math.max(0, (t - t0) / (t1 - t0))), t]);
  }
  const geo = lathe(rows, seg);
  const p = geo.attributes.position;
  const n = geo.attributes.normal;
  const X = new THREE.Vector3(1, 0, 0);
  const B = new THREE.Vector3();
  const N = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let k = 0; k < p.count; k++) {
    const t = Math.min(1, Math.max(0, p.getY(k)));
    const c = curve.getPointAt(t);
    const T = curve.getTangentAt(t);
    B.copy(X).addScaledVector(T, -T.dot(X)).normalize();
    N.crossVectors(B, T);
    const lx = p.getX(k) * flat;
    const lz = p.getZ(k);
    p.setXYZ(k, c.x + B.x * lx + N.x * lz, c.y + B.y * lx + N.y * lz, c.z + B.z * lx + N.z * lz);
    v.set(0, 0, 0).addScaledVector(B, n.getX(k) / flat).addScaledVector(T, n.getY(k)).addScaledVector(N, n.getZ(k)).normalize();
    n.setXYZ(k, v.x, v.y, v.z);
  }
  return put(geo);
}

// Hair slicked back from the face into a high ponytail with a scrunchie.
function ponytail(head) {
  const [sx, sy, sz] = head.s;
  const y = head.y;
  const out = [];
  // One cap tilted back: hairline high on the forehead, above the ears,
  // low at the nape.
  const cap = sphere(1, 20, 12, 0, Math.PI * 2, 0, 1.45);
  cap.rotateX(-0.6);
  out.push([L.hair, 'hair', put(cap, { p: [0, y + 0.006, -0.004], s: [sx * 1.07, sy * 1.1, sz * 1.08] })]);
  // Scrunchie high at the back of the crown.
  const root = [0, 1.585, -0.088];
  out.push([L.tank, 'cloth', put(new THREE.TorusGeometry(0.023, 0.011, 6, 12), {
    p: [root[0], root[1] + 0.002, root[2] - 0.012], r: [-0.25, 0, 0],
  })]);
  // The tail: lifts out from the tie, then falls in a soft swing.
  const tail = [[0.002, 0], [0.02, 0.02], [0.034, 0.09], [0.042, 0.28], [0.038, 0.5], [0.026, 0.75], [0.012, 0.93], [0, 1]];
  out.push([L.hair, 'hair', strand([
    root, [0, 1.59, -0.13], [0.012, 1.53, -0.172], [0.026, 1.42, -0.168], [0.03, 1.3, -0.128],
  ], tail, 12, 1.15)]);
  return out;
}
