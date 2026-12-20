// Hair study: soft loose auburn copper waves to the shoulders, middle part,
// fuller at the ends. Same red satin New Year's Eve dress.
import { THREE, put, sphere, cyl, lathe, build, makeRng } from '../kit.js';

const L = {
  skin: '#dca184',
  blush: '#e49a8c',
  hair: '#a1452a', // brighter auburn copper
  hairLight: '#c25e38',
  hairShade: '#6a2619',
  brows: '#55291b',
  eyes: '#22140e',
  shine: '#fff2e8',
  lips: '#b52c3d',
  dress: '#a81c33', // red satin
  shoes: '#1c1214',
  gold: '#d9b25c',
};
// Hair a little glossier and warmer than the stock finish so copper holds
// up under the purple night light.
const HAIR = { roughness: 0.5, metalness: 0.05, glow: 0.24, side: 'double' };

const HEAD = { y: 1.5, s: [0.093, 0.108, 0.102] };

export default {
  who: 'her',
  label: 'Red satin dress, auburn copper loose waves',
  dims: {
    height: 1.62,
    shoulder: [0.148, 1.27],
    hip: [0.07, 0],
    handDrop: 0.585,
    armRest: 0.05,
    legs: 'slide',
  },
  build: buildHer,
};

function buildHer() {
  const body = [
    ...dress(),
    ...face(),
    ...hair(),
  ];

  const arm = () => [
    [L.skin, 'skin', put(sphere(0.037, 10, 8))],
    [L.skin, 'skin', put(cyl(0.036, 0.028, 0.53, 8), { p: [0, -0.29, 0] })],
    [L.skin, 'skin', put(sphere(0.032, 8, 6), { p: [0, -0.585, 0.004], s: [0.75, 1.3, 0.95] })],
  ];
  const foot = () => [
    [L.shoes, 'dark', put(new THREE.CapsuleGeometry(0.034, 0.1, 3, 8), { p: [0, 0.032, 0.03], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.8] })],
  ];
  return {
    body: build(body),
    armL: build(arm()), armR: build(arm()),
    legL: build(foot()), legR: build(foot()),
  };
}

function dress() {
  return [
    [L.dress, 'dress', put(lathe([
      [0.255, 0.05], [0.24, 0.2], [0.205, 0.5], [0.178, 0.76], [0.165, 0.88],
      [0.122, 1.0], [0.127, 1.08], [0.147, 1.15], [0.138, 1.215],
    ], 16), { s: [1, 1, 0.76] })],
    [L.dress, 'dress', put(new THREE.CircleGeometry(0.255, 16), { p: [0, 0.05, 0], r: [Math.PI / 2, 0, 0] })],
    [L.dress, 'dress', put(new THREE.BoxGeometry(0.016, 0.1, 0.012), { p: [0.085, 1.265, 0.07], r: [0.35, 0, -0.12] })],
    [L.dress, 'dress', put(new THREE.BoxGeometry(0.016, 0.1, 0.012), { p: [-0.085, 1.265, 0.07], r: [0.35, 0, 0.12] })],
    [L.skin, 'skin', put(lathe(SHOULDER, 14), { s: [1.05, 1, 0.68] })],
    [L.skin, 'skin', put(cyl(0.04, 0.043, 0.13), { p: [0, 1.405, 0] })],
    [L.gold, 'gold', put(new THREE.TorusGeometry(0.058, 0.003, 3, 16), { p: [0, 1.33, 0.025], r: [Math.PI / 2 - 0.6, 0, 0] })],
  ];
}

function face() {
  const out = [
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, HEAD.y, 0], s: HEAD.s })],
    [L.skin, 'skin', put(sphere(0.078, 12, 8), { p: [0, 1.462, 0.015], s: [1, 0.95, 1.05] })],
    [L.skin, 'skin', put(sphere(0.011, 8, 6), { p: [0, 1.479, 0.101], s: [0.9, 1.15, 1] })],
    [L.lips, 'skin', put(sphere(0.018, 10, 6), { p: [0, 1.445, 0.092], s: [1.25, 0.55, 0.55] })],
  ];
  for (const s of [1, -1]) {
    // Small dark eyes with a catchlight and a winged liner flick.
    out.push([L.eyes, 'dark', put(sphere(0.0095, 8, 6), { p: [s * 0.034, 1.508, 0.0945], s: [1.25, 0.8, 0.5] })]);
    out.push([L.shine, 'skin', put(sphere(0.0024, 4, 3), { p: [s * 0.031 + 0.002, 1.511, 0.0995] })]);
    out.push([L.eyes, 'dark', put(new THREE.BoxGeometry(0.012, 0.003, 0.005), { p: [s * 0.0475, 1.512, 0.0885], r: [0, s * 0.5, s * 0.45] })]);
    out.push([L.brows, 'hair', put(new THREE.BoxGeometry(0.03, 0.005, 0.006), { p: [s * 0.036, 1.532, 0.091], r: [0, s * 0.3, -s * 0.12] })]);
    // Rosy cheeks.
    out.push([L.blush, 'skin', put(sphere(0.017, 8, 6), { p: [s * 0.052, 1.474, 0.074], r: [0, s * 0.6, 0], s: [1, 0.65, 0.3] })]);
  }
  return out;
}

// ---- hair ----

const SHOULDER = [[0.135, 1.19], [0.15, 1.25], [0.13, 1.305], [0.07, 1.345], [0.044, 1.36]];
const V = THREE.Vector3;

// Head ellipsoid radius at height y toward phi (0 front, PI/2 her left).
function headR(y, phi) {
  const k = 1 - ((y - HEAD.y) / HEAD.s[1]) ** 2;
  const q = Math.sqrt(Math.max(k, 0));
  return Math.max(0.046, 1 / Math.hypot(Math.sin(phi) / (HEAD.s[0] * q + 1e-6), Math.cos(phi) / (HEAD.s[2] * q + 1e-6)));
}

// Shoulder radius at height y toward phi, so hair rests on them.
function shoulderR(y, phi) {
  let r = y < 1.19 ? 0.15 : 0.04;
  for (let i = 0; i < SHOULDER.length - 1; i++) {
    const [r0, y0] = SHOULDER[i], [r1, y1] = SHOULDER[i + 1];
    if (y >= y0 && y <= y1) r = r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
  }
  return 1 / Math.hypot(Math.sin(phi) / (r * 1.05), Math.cos(phi) / (r * 0.68));
}

// A lock: a tube along pts, flattened against the head, its radius
// following the radii list from root to tip.
function lock(pts, radii, { wide = 1.7, deep = 0.6, seg = 16, rad = 6 } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new V(...p)), false, 'centripetal');
  const geo = new THREE.TubeGeometry(curve, seg, 1, rad, false);
  const pos = geo.attributes.position;
  const c = new V(), tan = new V(), out = new V(), off = new V();
  for (let i = 0; i <= seg; i++) {
    const t = i / seg;
    curve.getPointAt(t, c);
    curve.getTangentAt(t, tan);
    out.set(c.x, Math.max(0, c.y - HEAD.y), c.z);
    out.addScaledVector(tan, -out.dot(tan)).normalize();
    const f = t * (radii.length - 1);
    const k = Math.min(Math.floor(f), radii.length - 2);
    const r = radii[k] + (radii[k + 1] - radii[k]) * (f - k);
    for (let j = 0; j <= rad; j++) {
      const n = i * (rad + 1) + j;
      off.fromBufferAttribute(pos, n).sub(c);
      const a = off.dot(out);
      off.addScaledVector(out, -a).multiplyScalar(r * wide).addScaledVector(out, a * r * deep);
      pos.setXYZ(n, c.x + off.x, c.y + off.y, c.z + off.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

// Path of a lock that hangs from the crown at angle phi, clears the head
// and shoulders, and waves sideways by amp.
function hang(phi, { top = 1.585, end = 1.27, lift = 1.12, puff = 0.02, amp = 0, waves = 1.6, phase = 0, n = 12 } = {}) {
  const pts = [];
  let r = 0;
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    const y = top + (end - top) * t;
    r = Math.max(r, headR(y, phi) * lift, shoulderR(y, phi) + 0.02);
    const w = amp * Math.sin(Math.PI * 2 * waves * t + phase) * Math.min(1, t * 2);
    const rr = r + puff * t * t;
    const a = phi + w / rr;
    pts.push([rr * Math.sin(a), y, rr * Math.cos(a)]);
  }
  return pts;
}

function hair() {
  const [sx, sy, sz] = HEAD.s;
  const y = HEAD.y;
  const rng = makeRng(31);
  const out = [];
  // Crown in two halves tipped apart a little: the middle part.
  for (const side of [1, -1]) {
    out.push([L.hair, HAIR, put(sphere(1, 12, 8, side > 0 ? Math.PI / 2 : Math.PI * 1.5, Math.PI, 0, Math.PI * 0.32), {
      p: [side * 0.001, y + 0.004, -0.004], r: [0, 0, -side * 0.03], s: [sx * 1.13, sy * 1.1, sz * 1.12],
    })]);
  }
  // Sides and back of the head, open at the face.
  out.push([L.hair, HAIR, put(sphere(1, 16, 8, Math.PI / 2 + 0.72, Math.PI * 2 - 1.44, Math.PI * 0.26, Math.PI * 0.36), {
    p: [0, y + 0.002, -0.006], s: [sx * 1.14, sy * 1.1, sz * 1.12],
  })]);
  // Back of the crown, so the part stops at the top of the head.
  out.push([L.hair, HAIR, put(sphere(1, 8, 6, Math.PI * 1.5 - 0.75, 1.5, Math.PI * 0.12, Math.PI * 0.3), {
    p: [0, y + 0.004, -0.006], s: [sx * 1.135, sy * 1.1, sz * 1.125],
  })]);
  // Dark underlayer so no neck shows between the waves.
  const gap = 0.8;
  out.push([L.hairShade, HAIR, put(lathe([
    [0.13, 1.285], [0.122, 1.32], [0.104, 1.38], [0.102, 1.45], [0.104, 1.5], [0.096, 1.56],
  ], 16, gap, Math.PI * 2 - gap * 2), { p: [0, 0, -0.01], s: [1, 1, 0.97] })]);

  // Loose waves all round the back and sides, fuller at the ends.
  const N = 13;
  for (let i = 0; i < N; i++) {
    const phi = 0.95 + ((Math.PI * 2 - 1.9) * i) / (N - 1);
    const side = Math.abs(Math.sin(phi));
    const end = 1.25 + 0.05 * side * side + rng() * 0.015;
    const pts = hang(phi, {
      top: 1.585 - 0.03 * side, end, amp: 0.012 + 0.004 * rng(), phase: rng() * 6.28, puff: 0.026, waves: 1.5 + rng() * 0.3,
    });
    const color = i % 3 === 1 ? L.hairLight : L.hair;
    out.push([color, HAIR, put(lock(pts, [0.011, 0.014, 0.015, 0.016, 0.019, 0.021, 0.012]))]);
  }
  // Face-framing layers from the part, around the cheeks, onto the
  // collarbone with a soft outward wave.
  for (const s of [1, -1]) {
    out.push([L.hair, HAIR, put(lock([
      [s * 0.012, 1.612, 0.05], [s * 0.05, 1.592, 0.08], [s * 0.083, 1.545, 0.075],
      [s * 0.1, 1.49, 0.06], [s * 0.104, 1.43, 0.058], [s * 0.118, 1.37, 0.07],
      [s * 0.128, 1.32, 0.08], [s * 0.142, 1.28, 0.085],
    ], [0.008, 0.012, 0.014, 0.015, 0.016, 0.018, 0.017, 0.01], { wide: 1.6, deep: 0.55 }))]);
    out.push([L.hairLight, HAIR, put(lock(hang(s * 0.78, {
      top: 1.565, end: 1.27, amp: 0.012, phase: s > 0 ? 1 : 2.5, puff: 0.02, waves: 1.5,
    }), [0.01, 0.013, 0.014, 0.015, 0.018, 0.02, 0.011]))]);
  }
  return out;
}
