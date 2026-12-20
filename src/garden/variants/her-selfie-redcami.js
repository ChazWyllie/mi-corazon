// Her in the night selfie: bright red lace camisole with thin straps and a
// ruffled neckline, dark fitted jeans, small dark shoes, long dark brown
// hair with a middle part and face-framing layers to mid-back.
import { THREE, put, sphere, cyl, lathe, build } from '../kit.js';

const L = {
  skin: '#dca184',
  blush: '#e3998a',
  hair: '#452b1e', // dark brown
  hairShade: '#24160f',
  brows: '#3a2219',
  eyes: '#24150f',
  lips: '#c4505b',
  cami: '#d81e2e', // bright red lace
  jeans: '#2e3a5e', // dark wash
  shoes: '#221a1d',
};

// Lace: matte with a warm glow so the red stays bright at night.
const LACE = { roughness: 0.75, glow: 0.24 };
const RUFFLE = { roughness: 0.8, glow: 0.24, flatShading: true };
const HAIR = { roughness: 0.55, glow: 0.16, side: 'double' };

export default {
  who: 'her',
  label: 'Red lace cami, dark jeans, long dark brown hair',
  dims: {
    height: 1.61,
    shoulder: [0.148, 1.27],
    hip: [0.068, 0.8],
    handDrop: 0.585,
    armRest: 0.05,
    legs: 'swing',
  },
  build: buildHer,
};

// Lathe whose front opening changes row by row: [radius, y, half-angle].
function openLathe(rows, seg) {
  const g = lathe(rows.map(([r, y]) => [r, y]), seg);
  const pos = g.attributes.position;
  const n = rows.length;
  for (let i = 0; i <= seg; i++) {
    for (let j = 0; j < n; j++) {
      const [r, y, gap] = rows[j];
      const phi = gap + (i / seg) * (Math.PI * 2 - gap * 2);
      pos.setXYZ(j + i * n, r * Math.sin(phi), y, r * Math.cos(phi));
    }
  }
  return g;
}

// A tapered lock of hair along a curve, flattened against the body.
function lock(pts, w0, w1, d, segs = 8, rad = 6) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const pos = [];
  const rings = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const c = curve.getPointAt(t);
    const tan = curve.getTangentAt(t);
    const out = new THREE.Vector3(c.x, 0, c.z).normalize();
    const side = new THREE.Vector3().crossVectors(tan, out).normalize();
    const nrm = new THREE.Vector3().crossVectors(side, tan).normalize();
    const w = (w0 + (w1 - w0) * t) * (i === segs ? 0.2 : 1);
    const dd = d * (1 - 0.6 * t);
    const ring = [];
    for (let k = 0; k < rad; k++) {
      const a = (k / rad) * Math.PI * 2;
      ring.push(c.clone().addScaledVector(side, Math.cos(a) * w).addScaledVector(nrm, Math.sin(a) * dd));
    }
    rings.push(ring);
  }
  for (let i = 0; i < segs; i++) {
    for (let k = 0; k < rad; k++) {
      const a = rings[i][k], b = rings[i][(k + 1) % rad], c = rings[i + 1][k], e = rings[i + 1][(k + 1) % rad];
      pos.push(a.x, a.y, a.z, c.x, c.y, c.z, b.x, b.y, b.z, b.x, b.y, b.z, c.x, c.y, c.z, e.x, e.y, e.z);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

// Ruffled band: a short lathe whose top edge waves in and out.
function ruffle(r0, r1, y0, y1, waves, amp) {
  const g = lathe([[r0, y0], [r1, y1]], 36);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) < (y0 + y1) / 2) continue;
    const phi = Math.atan2(p.getX(i), p.getZ(i));
    const k = 1 + amp * Math.sin(phi * waves);
    p.setX(i, p.getX(i) * k);
    p.setZ(i, p.getZ(i) * k);
  }
  return g;
}

// Thin strap from the front of the cami over the shoulder to the back.
function strap(side) {
  const half = [[0.079, 1.19, 0.092], [0.08, 1.25, 0.091], [0.08, 1.29, 0.079], [0.081, 1.32, 0.055], [0.083, 1.336, 0.028], [0.084, 1.341, 0]];
  const pts = [...half, ...half.slice(0, -1).reverse().map(([x, y, z]) => [x, y, -z * 1.02])];
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(side * x, y, z)));
  return put(new THREE.TubeGeometry(curve, 20, 0.0045, 4, false));
}

function buildHer() {
  const head = { y: 1.5, s: [0.093, 0.108, 0.102] };

  const body = [
    // High-waisted dark jeans over the hips.
    [L.jeans, 'denim', put(lathe([
      [0.11, 0.7], [0.127, 0.78], [0.13, 0.85], [0.12, 0.92], [0.104, 0.975], [0.098, 1.0],
    ], 14), { s: [1, 1, 0.76] })],
    // Red lace camisole, fitted, ending just over the waistband.
    [L.cami, LACE, put(lathe([
      [0.12, 0.95], [0.112, 0.99], [0.111, 1.05], [0.122, 1.11], [0.13, 1.155], [0.126, 1.19],
    ], 16), { s: [1, 1, 0.74] })],
    [L.cami, LACE, put(new THREE.CircleGeometry(0.12, 16), { p: [0, 0.95, 0], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.74] })],
    // Ruffled neckline.
    [L.cami, RUFFLE, put(ruffle(0.124, 0.139, 1.178, 1.208, 14, 0.07), { s: [1, 1, 0.76] })],
    [L.cami, LACE, strap(1)],
    [L.cami, LACE, strap(-1)],
    // Shoulders, upper chest and neck.
    [L.skin, 'skin', put(lathe([[0.115, 1.165], [0.15, 1.25], [0.13, 1.305], [0.07, 1.345], [0.044, 1.36]], 14), { s: [1.05, 1, 0.68] })],
    [L.skin, 'skin', put(cyl(0.04, 0.043, 0.13), { p: [0, 1.405, 0] })],
    // Head: rounder, softer jaw.
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, head.y, 0], s: head.s })],
    [L.skin, 'skin', put(sphere(0.078, 12, 8), { p: [0, 1.462, 0.015], s: [1, 0.95, 1.05] })],
    // Small eyes with winged liner, arched brows, rosy cheeks, pink-red lips.
    [L.eyes, 'dark', put(sphere(0.0086, 8, 6), { p: [0.034, 1.507, 0.096], s: [1.25, 0.85, 0.5] })],
    [L.eyes, 'dark', put(sphere(0.0086, 8, 6), { p: [-0.034, 1.507, 0.096], s: [1.25, 0.85, 0.5] })],
    [L.eyes, 'dark', put(new THREE.BoxGeometry(0.012, 0.003, 0.005), { p: [0.0465, 1.511, 0.09], r: [0, 0.5, 0.45] })],
    [L.eyes, 'dark', put(new THREE.BoxGeometry(0.012, 0.003, 0.005), { p: [-0.0465, 1.511, 0.09], r: [0, -0.5, -0.45] })],
    [L.brows, HAIR, put(new THREE.BoxGeometry(0.03, 0.005, 0.006), { p: [0.036, 1.53, 0.092], r: [0, 0.3, -0.12] })],
    [L.brows, HAIR, put(new THREE.BoxGeometry(0.03, 0.005, 0.006), { p: [-0.036, 1.53, 0.092], r: [0, -0.3, 0.12] })],
    [L.blush, 'skin', put(sphere(0.016, 8, 6), { p: [0.055, 1.474, 0.074], r: [0, 0.6, 0], s: [1.3, 0.85, 0.3] })],
    [L.blush, 'skin', put(sphere(0.016, 8, 6), { p: [-0.055, 1.474, 0.074], r: [0, -0.6, 0], s: [1.3, 0.85, 0.3] })],
    [L.skin, 'skin', put(sphere(0.011, 8, 6), { p: [0, 1.479, 0.101], s: [0.9, 1.15, 1] })],
    [L.lips, 'skin', put(sphere(0.017, 10, 6), { p: [0, 1.445, 0.092], s: [1.2, 0.58, 0.55] })],
    ...herHair(head),
  ];

  const arm = () => [
    [L.skin, 'skin', put(sphere(0.037, 10, 8))],
    [L.skin, 'skin', put(cyl(0.036, 0.028, 0.53, 8), { p: [0, -0.29, 0] })],
    [L.skin, 'skin', put(sphere(0.032, 8, 6), { p: [0, -0.585, 0.004], s: [0.75, 1.3, 0.95] })],
  ];

  const leg = () => [
    // Fitted jeans, then a small dark flat.
    [L.jeans, 'denim', put(cyl(0.064, 0.05, 0.43, 9), { p: [0, -0.205, 0] })],
    [L.jeans, 'denim', put(cyl(0.05, 0.037, 0.37, 9), { p: [0, -0.585, 0] })],
    [L.shoes, 'leather', put(new THREE.CapsuleGeometry(0.033, 0.095, 3, 8), { p: [0, -0.77, 0.028], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.8] })],
  ];

  return {
    body: build(body),
    armL: build(arm()), armR: build(arm()),
    legL: build(leg()), legR: build(leg()),
  };
}

// Long hair: middle part, face-framing layers, a fall to mid-back that
// clears the shoulders, and a lock in front of each shoulder.
function herHair(head) {
  const [sx, sy, sz] = head.s;
  const y = head.y;
  const out = [];
  // Crown in two halves tipped apart a little, which draws the part.
  for (const side of [1, -1]) {
    out.push([L.hair, HAIR, put(sphere(1, 10, 8, side > 0 ? Math.PI / 2 : Math.PI * 1.5, Math.PI, 0, Math.PI * 0.3), {
      p: [side * 0.001, y + 0.004, -0.004], r: [0, 0, -side * 0.025], s: [sx * 1.1, sy * 1.08, sz * 1.1],
    })]);
  }
  // Sides and back over the ears, open at the face.
  out.push([L.hair, HAIR, put(sphere(1, 16, 8, Math.PI / 2 + 0.75, Math.PI * 2 - 1.5, Math.PI * 0.28, Math.PI * 0.32), {
    p: [0, y + 0.002, -0.006], s: [sx * 1.12, sy * 1.08, sz * 1.1],
  })]);
  // The long fall: open at the face, then only behind the shoulders, with a
  // soft V at the ends.
  const rows = [
    [0.112, 1.05, 2.3], [0.126, 1.1, 2.2], [0.14, 1.17, 2.08], [0.152, 1.24, 1.95],
    [0.152, 1.3, 1.65], [0.135, 1.36, 1.15], [0.12, 1.42, 0.82], [0.114, 1.48, 0.66], [0.104, 1.53, 0.62],
  ];
  const vEnds = (g) => {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      if (p.getY(i) > 1.06) continue;
      const off = Math.abs(Math.atan2(p.getX(i), -p.getZ(i))); // 0 at the middle of the back
      p.setY(i, p.getY(i) + 0.09 * Math.min(1, off / 0.9) ** 1.4);
    }
    g.computeVertexNormals();
    return g;
  };
  out.push([L.hair, HAIR, put(vEnds(openLathe(rows, 20)), { p: [0, 0, -0.014], s: [1.02, 1, 0.8] })]);
  const inner = rows.map(([r, yy, gap]) => [r - 0.008, yy + 0.004, gap + 0.02]);
  out.push([L.hairShade, HAIR, put(vEnds(openLathe(inner, 20)), { p: [0, 0, -0.014], s: [1.02, 1, 0.8] })]);
  // Face-framing layers from the part down past the cheeks.
  for (const side of [1, -1]) {
    out.push([L.hair, HAIR, put(sphere(1, 10, 8), {
      p: [side * 0.074, 1.465, 0.046], r: [0.08, side * 0.75, side * 0.16], s: [0.03, 0.125, 0.038],
    })]);
    // Long locks in front of each shoulder, down to the chest.
    out.push([L.hair, HAIR, lock([
      [side * 0.088, 1.47, 0.02], [side * 0.104, 1.39, 0.05], [side * 0.11, 1.3, 0.08], [side * 0.106, 1.2, 0.09], [side * 0.098, 1.11, 0.08],
    ], 0.042, 0.03, 0.016)]);
    out.push([L.hairShade, HAIR, lock([
      [side * 0.1, 1.45, -0.01], [side * 0.122, 1.37, 0.025], [side * 0.13, 1.28, 0.05], [side * 0.124, 1.19, 0.06],
    ], 0.032, 0.024, 0.014)]);
  }
  return out;
}
