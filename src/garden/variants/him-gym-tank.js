// Him at the gym: black athletic tank, black shorts above the knee, black
// bracelet, white sneakers, gold chain with a cross, stud earrings, curly
// mushroom top with a low taper fade. Very athletic build.
import { THREE, put, sphere, cyl, lathe, build, makeRng } from '../kit.js';

const L = {
  skin: '#c08867',
  hair: '#141010', // black curls
  fade: '#45373a', // short faded sides
  stubble: '#7a5443',
  eyes: '#1a1210',
  lips: '#9c5d4a',
  tank: '#2c2b33', // black, a shade lighter than the shorts
  shorts: '#151418', // black
  white: '#efebe6', // sneakers, socks, stud earrings
  gold: '#d9b25c',
};

export default {
  who: 'him',
  label: 'Gym: black tank, black shorts, gold chain',
  dims: {
    height: 1.83,
    shoulder: [0.226, 1.39],
    hip: [0.1, 0.93],
    handDrop: 0.67,
    armRest: 0.13, // big arms hang a little wider
    legs: 'swing',
  },
  build: buildHim,
};

function buildHim() {
  const head = { y: 1.655, s: [0.105, 0.119, 0.116] };

  const body = [
    // Seat of the shorts.
    [L.shorts, 'cloth', put(lathe([
      [0.05, 0.8], [0.15, 0.83], [0.173, 0.9], [0.171, 0.96], [0.164, 1.0],
    ], 14), { s: [1.08, 1, 0.72] })],
    // Tank: broad chest and lats, narrow waist, scoop neck, deep armholes.
    [L.tank, 'cloth', put(cutLathe([
      [0.177, 0.93], [0.17, 1.0], [0.168, 1.06], [0.18, 1.14], [0.203, 1.23], [0.218, 1.3],
      [0.219, 1.35], [0.207, 1.4], [0.185, 1.44], [0.15, 1.47],
    ], 22, tankTop), { s: [1.1, 1, 0.72] })],
    // Wide straps over the trapezius, rising out of the tank edge.
    ...[1, -1].map((side) => [L.tank, 'cloth', strand([
      [side * 0.118, 1.37, 0.132], [side * 0.118, 1.43, 0.115], [side * 0.117, 1.47, 0.079], [side * 0.116, 1.503, 0],
      [side * 0.117, 1.47, -0.079], [side * 0.118, 1.43, -0.115], [side * 0.118, 1.37, -0.132],
    ], [[0, 0], [0.006, 0.01], [0.006, 0.99], [0, 1]], 6, 4)]),
    // Chest, shoulders and traps.
    [L.skin, 'skin', put(lathe([
      [0.19, 1.22], [0.207, 1.3], [0.21, 1.36], [0.198, 1.41], [0.172, 1.45], [0.13, 1.483], [0.085, 1.515], [0.066, 1.53],
    ], 16), { s: [1.1, 1, 0.72] })],
    // Thick neck.
    [L.skin, 'skin', put(cyl(0.062, 0.07, 0.15), { p: [0, 1.535, 0] })],
    // Head: cranium plus a firmer jaw.
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, head.y, 0], s: head.s })],
    [L.skin, 'skin', put(sphere(0.085, 12, 8), { p: [0, 1.6, 0.02], s: [1, 0.95, 1.05] })],
    // Ears and stud earrings.
    [L.skin, 'skin', put(sphere(0.028, 8, 6), { p: [0.104, 1.652, 0], s: [0.45, 1, 0.8] })],
    [L.skin, 'skin', put(sphere(0.028, 8, 6), { p: [-0.104, 1.652, 0], s: [0.45, 1, 0.8] })],
    [L.white, 'gold', put(sphere(0.008, 6, 4), { p: [0.112, 1.626, 0.006] })],
    [L.white, 'gold', put(sphere(0.008, 6, 4), { p: [-0.112, 1.626, 0.006] })],
    // Face.
    [L.eyes, 'dark', put(sphere(0.0125, 8, 6), { p: [0.038, 1.668, 0.104], s: [1.2, 0.8, 0.5] })],
    [L.eyes, 'dark', put(sphere(0.0125, 8, 6), { p: [-0.038, 1.668, 0.104], s: [1.2, 0.8, 0.5] })],
    [L.hair, 'hair', put(new THREE.BoxGeometry(0.038, 0.0075, 0.01), { p: [0.04, 1.693, 0.101], r: [0, 0.25, -0.06] })],
    [L.hair, 'hair', put(new THREE.BoxGeometry(0.038, 0.0075, 0.01), { p: [-0.04, 1.693, 0.101], r: [0, -0.25, 0.06] })],
    [L.skin, 'skin', put(sphere(0.014, 8, 6), { p: [0, 1.64, 0.113], s: [0.85, 1.3, 0.95] })],
    [L.lips, 'skin', put(sphere(0.02, 8, 6), { p: [0, 1.598, 0.103], s: [1.3, 0.38, 0.45] })],
    // Thin mustache and chin stubble.
    [L.stubble, 'skin', put(sphere(0.022, 8, 4), { p: [0, 1.613, 0.106], s: [1.35, 0.2, 0.35] })],
    [L.stubble, 'skin', put(sphere(0.03, 8, 6), { p: [0, 1.563, 0.093], s: [0.75, 0.3, 0.4] })],
    // Gold chain lying on the chest, small cross.
    [L.gold, 'gold', strand([
      [-0.06, 1.505, 0.04], [-0.07, 1.47, 0.1], [-0.04, 1.425, 0.145], [0, 1.41, 0.153],
      [0.04, 1.425, 0.145], [0.07, 1.47, 0.1], [0.06, 1.505, 0.04],
    ], [[0, 0], [0.0035, 0.01], [0.0035, 0.99], [0, 1]], 4)],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.008, 0.032, 0.006), { p: [0, 1.39, 0.156], r: [-0.25, 0, 0] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.022, 0.007, 0.006), { p: [0, 1.397, 0.154], r: [-0.25, 0, 0] })],
    ...himHair(head),
  ];

  const arm = (side, bracelet) => {
    const out = [
      // Big deltoid, biceps, forearm and a hand.
      [L.skin, 'skin', put(sphere(0.08, 12, 9), { p: [side * 0.006, -0.008, 0], s: [1, 1, 0.95] })],
      [L.skin, 'skin', put(cyl(0.07, 0.058, 0.32, 10), { p: [0, -0.17, 0] })],
      [L.skin, 'skin', put(sphere(1, 10, 8), { p: [0, -0.19, 0.016], s: [0.064, 0.115, 0.064] })],
      [L.skin, 'skin', put(cyl(0.057, 0.042, 0.31, 10), { p: [0, -0.48, 0] })],
      [L.skin, 'skin', put(sphere(1, 8, 6), { p: [0, -0.42, 0.006], s: [0.057, 0.085, 0.055] })],
      [L.skin, 'skin', put(sphere(0.046, 8, 6), { p: [0, -0.67, 0.005], s: [0.75, 1.3, 1] })],
    ];
    if (bracelet) {
      out.push([L.shorts, 'leather', put(new THREE.TorusGeometry(0.045, 0.0065, 4, 14), { p: [0, -0.6, 0], r: [Math.PI / 2, 0, 0] })]);
    }
    return out;
  };

  const leg = () => [
    // Loose shorts ending above the knee.
    [L.shorts, 'cloth', put(cyl(0.1, 0.104, 0.4, 10), { p: [0, -0.16, 0] })],
    [L.shorts, 'cloth', put(new THREE.RingGeometry(0.075, 0.104, 10), { p: [0, -0.359, 0], r: [Math.PI / 2, 0, 0] })],
    // Strong thigh, knee, calf.
    [L.skin, 'skin', put(cyl(0.08, 0.062, 0.13, 10), { p: [0, -0.39, 0] })],
    [L.skin, 'skin', put(sphere(0.058, 8, 6), { p: [0, -0.46, 0.004] })],
    [L.skin, 'skin', put(cyl(0.058, 0.04, 0.39, 10), { p: [0, -0.655, 0] })],
    [L.skin, 'skin', put(sphere(1, 10, 8), { p: [0, -0.6, -0.01], s: [0.058, 0.13, 0.06] })],
    // Sock and sneaker.
    [L.white, 'cloth', put(cyl(0.045, 0.045, 0.04, 10), { p: [0, -0.84, 0] })],
    [L.white, 'cloth', put(new THREE.CapsuleGeometry(0.05, 0.17, 3, 8), { p: [0, -0.885, 0.045], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.82] })],
  ];

  return {
    body: build(body),
    // armL is the right arm, which wears the bracelet in the photo.
    armL: build(arm(-1, true)), armR: build(arm(1, false)),
    legL: build(leg()), legR: build(leg()),
  };
}

// Tank top edge height by angle round the body (0 at the front): a scoop at
// the front, deep armholes at the sides, higher at the back.
function tankTop(phi) {
  const c = Math.cos(phi);
  const s = Math.abs(Math.sin(phi));
  return 1.445 - 0.07 * Math.max(0, c) ** 4 - 0.02 * Math.max(0, -c) ** 4 - 0.17 * s ** 6;
}

// A lathe whose top edge height depends on the angle round the body, for
// necklines and armholes. Points are [radius, y] from bottom to top.
function cutLathe(points, seg, top, rows = 16) {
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

// A round band bent along a curve. profile is [radius, t] with t from 0 to
// 1 along it; flat widens it sideways (along x).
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
    B.copy(X).addScaledVector(T, -T.dot(X));
    if (B.lengthSq() < 1e-6) B.set(0, 1, 0);
    B.normalize();
    N.crossVectors(B, T);
    const lx = p.getX(k) * flat;
    const lz = p.getZ(k);
    p.setXYZ(k, c.x + B.x * lx + N.x * lz, c.y + B.y * lx + N.y * lz, c.z + B.z * lx + N.z * lz);
    v.set(0, 0, 0).addScaledVector(B, n.getX(k) / flat).addScaledVector(T, n.getY(k)).addScaledVector(N, n.getZ(k)).normalize();
    n.setXYZ(k, v.x, v.y, v.z);
  }
  return put(geo);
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
