// Him in the New Year's Eve outfit (black shirt, light jeans, gold chain),
// hair study: tight defined coils on a rounded mushroom top, clean low taper
// fade with short sides and a crisp line-up at the temples.
import { THREE, put, sphere, cyl, lathe, build, makeRng } from '../kit.js';

const L = {
  skin: '#c08867',
  hair: '#141010', // brows and the dark volume under the curls
  curl: '#2e201b', // coils, a touch lighter so each one catches light
  curlHi: '#4a332a', // a few lit coils
  fade: '#2c2221', // short sides
  fadeLo: '#664a3f', // the taper
  stubble: '#7a5443',
  eyes: '#1a1210',
  lips: '#9c5d4a',
  shirt: '#1c1b20', // black
  jeans: '#86a2c6', // light wash
  white: '#efebe6', // sneakers, stud earrings
  gold: '#d9b25c',
};

// Smooth, a little glossy, so every coil gets its own highlight.
const CURL = { roughness: 0.42, metalness: 0.05, glow: 0.12, side: 'double' };

export default {
  who: 'him',
  label: 'NYE black shirt, tight coils, low taper fade',
  dims: {
    height: 1.83,
    shoulder: [0.218, 1.39], // arm pivots at x = ±0.218
    hip: [0.1, 0.93], // leg pivots
    handDrop: 0.67, // shoulder pivot to the middle of the hand
    armRest: 0.1, // arms hang a little away from the body
    legs: 'swing',
  },
  build: buildHim,
};

function buildHim() {
  const head = { y: 1.655, s: [0.105, 0.119, 0.116] };

  const body = [
    // Hips and seat of the jeans.
    [L.jeans, 'cloth', put(lathe([[0.15, 0.84], [0.162, 0.9], [0.158, 1.0]], 12), { s: [1, 1, 0.72] })],
    // Shirt: broad chest, narrower waist, untucked.
    [L.shirt, 'cloth', put(lathe([
      [0.165, 0.95], [0.163, 1.04], [0.172, 1.14], [0.196, 1.26], [0.206, 1.35],
      [0.19, 1.41], [0.155, 1.45], [0.095, 1.485], [0.065, 1.5],
    ], 14), { s: [1.08, 1, 0.7] })],
    // Open collar: a V of skin at the front.
    [L.skin, 'skin', put(new THREE.ConeGeometry(0.045, 0.11, 3), { p: [0, 1.445, 0.118], r: [0, 0, Math.PI], s: [1, 1, 0.35] })],
    [L.shirt, 'cloth', put(lathe([[0.084, 1.47], [0.072, 1.515]], 12, 0.55, Math.PI * 2 - 1.1))],
    // Neck.
    [L.skin, 'skin', put(cyl(0.058, 0.064, 0.15), { p: [0, 1.535, 0] })],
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
    // Gold chain with a small cross.
    [L.gold, 'gold', put(new THREE.TorusGeometry(0.075, 0.0045, 3, 16), { p: [0, 1.47, 0.03], r: [Math.PI / 2 - 0.55, 0, 0] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.008, 0.032, 0.006), { p: [0, 1.405, 0.13] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.022, 0.007, 0.006), { p: [0, 1.412, 0.13] })],
    ...himHair(head),
  ];

  const arm = (side) => [
    // Short sleeve over the shoulder, then the arm and a hand.
    [L.shirt, 'cloth', put(sphere(0.066, 10, 8), { p: [side * 0.004, -0.005, 0], s: [1, 0.95, 0.95] })],
    [L.shirt, 'cloth', put(cyl(0.07, 0.066, 0.2), { p: [side * 0.004, -0.09, 0] })],
    [L.skin, 'skin', put(cyl(0.058, 0.042, 0.5, 8), { p: [0, -0.4, 0] })],
    [L.skin, 'skin', put(sphere(0.045, 8, 6), { p: [0, -0.67, 0.005], s: [0.75, 1.3, 1] })],
  ];

  const leg = () => [
    [L.jeans, 'cloth', put(cyl(0.088, 0.066, 0.47, 9), { p: [0, -0.22, 0] })],
    [L.jeans, 'cloth', put(cyl(0.066, 0.056, 0.42, 9), { p: [0, -0.66, 0] })],
    // Sneaker.
    [L.white, 'cloth', put(new THREE.CapsuleGeometry(0.05, 0.17, 3, 8), { p: [0, -0.885, 0.045], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.82] })],
  ];

  return {
    body: build(body),
    armL: build(arm(-1)), armR: build(arm(1)),
    legL: build(leg()), legR: build(leg()),
  };
}

const TAU = Math.PI * 2;

// Point and outward normal on the head, relative to its center. phi runs
// around (0 front, PI/2 his left side), t from the crown down.
function onHead(s, phi, t, lift) {
  const x = Math.sin(t) * Math.sin(phi), y = Math.cos(t), z = Math.sin(t) * Math.cos(phi);
  return [
    new THREE.Vector3(x * s[0] * lift, y * s[1] * lift, z * s[2] * lift),
    new THREE.Vector3(x / s[0], y / s[1], z / s[2]).normalize(),
  ];
}

// A strip of scalp from phi0 to phi1, each column from top(d) to bottom(d),
// where d is the angle from the front (0 to PI). lift may be a function.
function band(head, phi0, phi1, top, bottom, lift, cols = 40, rows = 2) {
  const lf = typeof lift === 'function' ? lift : () => lift;
  const pos = [];
  const index = [];
  for (let i = 0; i <= cols; i++) {
    const phi = phi0 + (phi1 - phi0) * (i / cols);
    const d = Math.min(phi, TAU - phi);
    const a = top(d), b = bottom(d);
    for (let j = 0; j <= rows; j++) {
      const t = a + (b - a) * (j / rows);
      const [p] = onHead(head.s, phi, t, lf(d, t));
      pos.push(p.x, p.y + head.y, p.z);
    }
  }
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const k = i * (rows + 1) + j, n = k + rows + 1;
      index.push(k, k + 1, n, n, k + 1, n + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return put(g);
}

// Smooth curve through [d, value] points, d rising.
function curve(pts) {
  return (d) => {
    if (d <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      const [d1, v1] = pts[i];
      if (d <= d1) {
        const [d0, v0] = pts[i - 1];
        const k = (1 - Math.cos(Math.PI * (d - d0) / (d1 - d0))) / 2;
        return v0 + (v1 - v0) * k;
      }
    }
    return pts[pts.length - 1][1];
  };
}

// A springy curl: a short helix of tube.
class Helix extends THREE.Curve {
  constructor(r, turns, len) {
    super();
    Object.assign(this, { r, turns, len });
  }
  getPoint(u, out = new THREE.Vector3()) {
    const a = u * this.turns * TAU;
    return out.set(Math.cos(a) * this.r, (u - 0.5) * this.len, Math.sin(a) * this.r);
  }
}
const coil = (r, tube, turns, len, seg) => new THREE.TubeGeometry(new Helix(r, turns, len), seg, tube, 3, false);

// Stand a curl on the scalp at p. Its local y (a coil's axis) lies along
// the scalp at angle a (0 around the head, PI/2 up toward the crown); its
// local z (a ring's axis) points out of the scalp.
// a may also be a direction, laid flat onto the scalp.
function seat(geo, head, p, n, a) {
  let axis;
  if (typeof a === 'number') {
    const ref = Math.abs(n.y) < 0.95 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const u = new THREE.Vector3().crossVectors(ref, n).normalize();
    const v = new THREE.Vector3().crossVectors(n, u);
    axis = u.multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a));
  } else {
    axis = a.clone().addScaledVector(n, -a.dot(n)).normalize();
  }
  const x = new THREE.Vector3().crossVectors(axis, n);
  geo.applyMatrix4(new THREE.Matrix4().makeBasis(x, axis, n).setPosition(p.x, p.y + head.y, p.z));
  return put(geo);
}

// Short faded sides as bands of color, darkest at the top. Each band is
// [color, from, to, lift], from and to as fractions of the way from under
// the curls (top) down to the bottom edge (low). The front edge at the
// temple is a crisp line-up.
function fade(head, temple, top, low, bands) {
  const at = (k) => (d) => top(d) + (low(d) - top(d)) * k;
  return bands.map(([color, k0, k1, lift]) => [color, 'hair', band(head, temple, TAU - temple, at(k0), at(k1), lift)]);
}

// Rounded mushroom of tight coils over a dark cap, low taper fade.
function himHair(head) {
  // Where the curls end, by angle d from the front: the fringe stops above
  // the brows, lower at the back.
  const edge = curve([[0, 0.98], [1.2, 1.08], [2.2, 1.2], [Math.PI, 1.26]]);
  // Bottom of the fade: sideburn in front of the ear, up over the ear, down
  // to the nape.
  const low = curve([[1.02, 1.62], [1.22, 1.56], [1.38, 1.3], [1.6, 1.24], [1.85, 1.32], [2.2, 1.78], [2.7, 2.16], [Math.PI, 2.26]]);
  const out = fade(head, 1.02, (d) => edge(d) - 0.12, low, [
    [L.fade, 0, 0.64, 1.022],
    [L.fadeLo, 0.64, 1, 1.012],
  ]);
  // Dark cap so no scalp shows between the coils; it stays behind the fringe.
  out.push([L.hair, 'hair', band(head, 0, TAU, () => 0.001, (d) => edge(d) - 0.1 + 0.035 * d, 1.07, 28, 4)]);
  const rng = makeRng(11);
  const n = 150;
  for (let i = 0; i < n; i++) {
    const phi = i * 2.399963 + (rng() - 0.5) * 0.2;
    const u = (i + 0.5) / n;
    const d = Math.acos(Math.cos(phi));
    const maxT = edge(d);
    const t = Math.acos(1 - u * (1 - Math.cos(maxT)));
    const k = t / maxT;
    // Rounded top, the edge pushed out a little like a mushroom.
    const [p, nrm] = onHead(head.s, phi, t, 1.12 + 0.07 * k * k);
    p.y += 0.012;
    const r = 0.012 + rng() * 0.004;
    // Mostly coils seen from the side, some seen end-on as rings.
    const geo = i % 3 === 2
      ? new THREE.TorusGeometry(r * 0.9, r * 0.6, 3, 8)
      : coil(r, r * 0.62, 1.3, r * 2.2, 9);
    const color = rng() < 0.18 && k < 0.75 ? L.curlHi : L.curl;
    out.push([color, CURL, seat(geo, head, p, nrm, rng() * TAU)]);
  }
  return out;
}
