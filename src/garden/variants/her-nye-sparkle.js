// Her on New Year's Eve 2026 with a festive twist: the red satin maxi dress
// with thin straps and the open laced back, long dark hair in soft big
// waves, gold drop earrings, sparkly gold bracelets, gold heels.
import { THREE, put, sphere, cyl, build } from '../kit.js';

const L = {
  skin: '#dca184',
  cheek: '#e39a8c',
  hair: '#4a2b1f', // dark brown
  hairShade: '#33201a',
  brows: '#3a2219',
  eyes: '#2a1812',
  lips: '#b3263a',
  dress: '#9c1a30', // deep red satin
  lace: '#6a0f20',
  gold: '#dcb45e',
};

export default {
  who: 'her',
  label: "New Year's Eve: red satin, gold sparkle, wavy dark hair",
  dims: {
    height: 1.61,
    shoulder: [0.148, 1.27],
    hip: [0.07, 0], // feet sit under the dress
    handDrop: 0.585,
    armRest: 0.05,
    legs: 'slide',
  },
  build: buildHer,
};

// ---- geometry helpers ----------------------------------------------------

// Grid surface. f(u, j) gives [x, y, z] for u in [0, 1] and row j.
function surf(nu, nv, f, wrap = false, flip = false) {
  const cols = wrap ? nu : nu + 1;
  const pos = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i < cols; i++) pos.push(...f(i / nu, j));
  const idx = [];
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * cols + i, b = j * cols + ((i + 1) % cols), c = a + cols, d = b + cols;
      if (flip) idx.push(a, d, b, a, c, d);
      else idx.push(a, b, d, a, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return put(g);
}

// Rings around the y axis, bottom to top: [y, rx, rz, dz, gap]. gap leaves
// an opening of that half angle at the back. phi 0 is the front.
function rings(rows, seg = 16) {
  const open = rows.some((r) => r[4]);
  return surf(seg, rows.length - 1, (u, j) => {
    const [y, rx, rz, dz = 0, gap = 0] = rows[j];
    const a = open ? -(Math.PI - gap) + u * 2 * (Math.PI - gap) : u * Math.PI * 2;
    return [Math.sin(a) * rx, y, Math.cos(a) * rz + dz];
  }, !open);
}

// A thin bar from a to b.
function bar(a, b, w, t) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const dir = B.clone().sub(A);
  const g = new THREE.BoxGeometry(w, dir.length(), t);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()));
  g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
  return put(g);
}

// A flat tapered lock of hair along points; its flat side faces away from
// the y axis. w(t) and d(t) are half width and half thickness.
function lock(pts, w, d, n = 14, m = 8) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const frames = [];
  for (let j = 0; j <= n; j++) {
    const t = j / n;
    const p = curve.getPointAt(t);
    const tg = curve.getTangentAt(t);
    const out = new THREE.Vector3(p.x, 0, p.z).normalize();
    out.sub(tg.clone().multiplyScalar(out.dot(tg))).normalize();
    const side = new THREE.Vector3().crossVectors(tg, out).normalize();
    frames.push({ p, out, side, w: w(t), d: d(t) });
  }
  return surf(m, n, (u, j) => {
    const f = frames[j];
    const a = u * Math.PI * 2;
    const c = Math.cos(a) * f.w, s = Math.sin(a) * f.d;
    return [f.p.x + f.side.x * c + f.out.x * s, f.p.y + f.side.y * c + f.out.y * s, f.p.z + f.side.z * c + f.out.z * s];
  }, true);
}

const lerpTable = (tab, y) => {
  // tab rows are [y, ...values], y descending.
  if (y >= tab[0][0]) return tab[0].slice(1);
  for (let i = 1; i < tab.length; i++) {
    if (y >= tab[i][0]) {
      const [y0, ...a] = tab[i - 1];
      const [y1, ...b] = tab[i];
      const k = (y - y0) / (y1 - y0);
      return a.map((v, n) => v + (b[n] - v) * k);
    }
  }
  return tab[tab.length - 1].slice(1);
};
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// ---- the figure ------------------------------------------------------------

function buildHer() {
  const head = { y: 1.5, s: [0.093, 0.108, 0.102] };

  const body = [
    // Skirt: fitted over the hips, falling straight with a soft flare.
    [L.dress, 'dress', rings([
      [0.035, 0.2, 0.178], [0.12, 0.19, 0.166], [0.3, 0.172, 0.146], [0.5, 0.16, 0.132],
      [0.68, 0.157, 0.124], [0.8, 0.162, 0.121], [0.88, 0.156, 0.114], [0.95, 0.135, 0.098],
      [0.99, 0.123, 0.089],
    ], 18)],
    [L.dress, 'dress', put(new THREE.CircleGeometry(1, 18), { p: [0, 0.035, 0], r: [Math.PI / 2, 0, 0], s: [0.2, 0.178, 1] })],
    // Bodice, open at the back from the shoulder blades to the waist.
    [L.dress, 'dress', rings([
      [0.985, 0.124, 0.09, 0, 0], [1.0, 0.12, 0.087, 0, 0.32], [1.03, 0.118, 0.086, 0.002, 0.52],
      [1.08, 0.123, 0.089, 0.004, 0.6], [1.13, 0.134, 0.098, 0.008, 0.64], [1.17, 0.138, 0.103, 0.011, 0.66],
      [1.205, 0.135, 0.097, 0.01, 0.68], [1.212, 0.128, 0.09, 0.009, 0.7],
    ], 18)],
    // Thin straps over the shoulders, down to the lacing at the back.
    [L.dress, 'dress', bar([0.072, 1.2, 0.098], [0.095, 1.315, 0.03], 0.012, 0.006)],
    [L.dress, 'dress', bar([-0.072, 1.2, 0.098], [-0.095, 1.315, 0.03], 0.012, 0.006)],
    [L.dress, 'dress', bar([0.095, 1.315, 0.0], [0.085, 1.2, -0.078], 0.012, 0.006)],
    [L.dress, 'dress', bar([-0.095, 1.315, 0.0], [-0.085, 1.2, -0.078], 0.012, 0.006)],
    // Crisscross laces over the open back.
    ...backLaces(),
    // Skin: back and chest under the bodice, shoulders, neck.
    [L.skin, 'skin', rings([
      [0.98, 0.115, 0.08], [1.05, 0.114, 0.079], [1.12, 0.126, 0.086], [1.18, 0.13, 0.088],
      [1.23, 0.138, 0.09], [1.265, 0.146, 0.088], [1.292, 0.142, 0.082], [1.315, 0.12, 0.07],
      [1.335, 0.08, 0.055], [1.35, 0.048, 0.044], [1.36, 0.042, 0.04],
    ], 16)],
    [L.skin, 'skin', put(cyl(0.039, 0.042, 0.13), { p: [0, 1.405, -0.004] })],
    // Head: rounder, softer jaw.
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, head.y, 0], s: head.s })],
    [L.skin, 'skin', put(sphere(0.078, 12, 8), { p: [0, 1.462, 0.015], s: [1, 0.95, 1.05] })],
    ...face(),
    ...earrings(),
    ...hair(head),
  ];

  const arm = () => [
    [L.skin, 'skin', put(sphere(0.036, 10, 8), { s: [1, 1.05, 1] })],
    [L.skin, 'skin', put(cyl(0.033, 0.027, 0.28, 8), { p: [0, -0.14, 0] })],
    [L.skin, 'skin', put(sphere(0.027, 8, 6), { p: [0, -0.28, 0] })],
    [L.skin, 'skin', put(cyl(0.027, 0.021, 0.26, 8), { p: [0, -0.41, 0.004] })],
    [L.skin, 'skin', put(sphere(0.032, 8, 6), { p: [0, -0.585, 0.006], s: [0.72, 1.3, 0.92] })],
    ...bracelet(),
  ];

  // Small gold heels: a pointed slipper tipped toe-down on a short heel.
  const foot = () => [
    [L.gold, 'gold', put(new THREE.CapsuleGeometry(0.03, 0.11, 3, 8), { p: [0, 0.038, 0.035], r: [Math.PI / 2 + 0.22, 0, 0], s: [1, 1, 0.75] })],
    [L.gold, 'gold', put(new THREE.CylinderGeometry(0.008, 0.011, 0.05, 6), { p: [0, 0.025, -0.03] })],
  ];

  return {
    body: build(body),
    armL: build(arm()), armR: build(arm()),
    legL: build(foot()), legR: build(foot()),
  };
}

// Gold drops that hang just in front of the hair.
function earrings() {
  const out = [];
  for (const s of [1, -1]) {
    out.push([L.gold, 'gold', put(sphere(0.0055, 6, 4), { p: [s * 0.087, 1.474, 0.046] })]);
    out.push([L.gold, 'gold', bar([s * 0.087, 1.472, 0.046], [s * 0.088, 1.452, 0.048], 0.0025, 0.0025)]);
    out.push([L.gold, 'gold', put(new THREE.OctahedronGeometry(0.009, 0), { p: [s * 0.088, 1.444, 0.048], s: [0.8, 1.4, 0.8] })]);
  }
  return out;
}

// A sparkly gold bracelet at the wrist: a band set with faceted stones.
function bracelet() {
  const out = [[L.gold, 'gold', put(new THREE.TorusGeometry(0.0255, 0.0048, 4, 14), { p: [0, -0.528, 0.004], r: [Math.PI / 2, 0, 0] })]];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    out.push([L.gold, 'gold', put(new THREE.OctahedronGeometry(0.0062, 0), {
      p: [Math.sin(a) * 0.028, -0.528, Math.cos(a) * 0.028 + 0.004], r: [0, a, 0.6],
    })]);
  }
  return out;
}

function backLaces() {
  const out = [];
  // Edge of the opening on the bodice surface at height y.
  const edge = (y, side) => {
    const g = 0.32 + 0.36 * smooth(1.0, 1.1, y);
    const rx = 0.12 + 0.016 * smooth(1.04, 1.15, y);
    const rz = 0.087 + 0.012 * smooth(1.04, 1.15, y);
    const a = Math.PI - g;
    return [side * Math.sin(a) * rx, y, Math.cos(a) * rz - 0.003];
  };
  const ys = [1.03, 1.075, 1.12, 1.165, 1.2];
  for (let i = 0; i < ys.length - 1; i++) {
    out.push([L.lace, 'satin', bar(edge(ys[i], 1), edge(ys[i + 1], -1), 0.006, 0.004)]);
    out.push([L.lace, 'satin', bar(edge(ys[i], -1), edge(ys[i + 1], 1), 0.006, 0.004)]);
  }
  // Ties hanging at the small of the back.
  out.push([L.lace, 'satin', bar([0.004, 1.02, -0.092], [0.02, 0.9, -0.12], 0.006, 0.004)]);
  out.push([L.lace, 'satin', bar([-0.004, 1.02, -0.092], [-0.012, 0.92, -0.118], 0.006, 0.004)]);
  return out;
}

function face() {
  const out = [];
  for (const s of [1, -1]) {
    // Small almond eyes with winged liner.
    out.push([L.eyes, 'dark', put(sphere(0.0085, 8, 6), { p: [s * 0.034, 1.507, 0.096], r: [0, 0, s * 0.08], s: [1.25, 0.88, 0.45] })]);
    out.push([L.eyes, 'dark', put(new THREE.BoxGeometry(0.026, 0.0024, 0.004), { p: [s * 0.036, 1.5148, 0.0965], r: [0, s * 0.35, s * 0.1] })]);
    out.push([L.eyes, 'dark', put(new THREE.BoxGeometry(0.01, 0.0026, 0.004), { p: [s * 0.0505, 1.516, 0.091], r: [0, s * 0.6, s * 0.5] })]);
    // Soft arched brows.
    out.push([L.brows, 'hair', put(new THREE.BoxGeometry(0.03, 0.0045, 0.005), { p: [s * 0.036, 1.536, 0.093], r: [0, s * 0.3, s * 0.07] })]);
    // Rosy cheeks.
    out.push([L.cheek, 'skin', put(sphere(0.012, 8, 6), { p: [s * 0.05, 1.477, 0.084], r: [0, s * 0.5, 0], s: [1, 0.6, 0.25] })]);
  }
  // Nose and red lips.
  out.push([L.skin, 'skin', put(sphere(0.01, 8, 6), { p: [0, 1.48, 0.101], s: [0.85, 1.2, 1] })]);
  out.push([L.lips, 'skin', put(sphere(0.016, 10, 6), { p: [0, 1.447, 0.093], s: [1.25, 0.5, 0.5] })]);
  return out;
}

// Long dark hair in soft big waves: middle part, waved face-framing layers,
// a full fall to mid-back.
function hair(head) {
  const [sx, sy, sz] = head.s;
  const y = head.y;
  const out = [];
  // Crown in two halves tipped apart a little, which draws the part.
  for (const side of [1, -1]) {
    out.push([L.hair, 'hair', put(sphere(1, 10, 8, side > 0 ? Math.PI / 2 : Math.PI * 1.5, Math.PI, 0, Math.PI * 0.32), {
      p: [side * 0.001, y + 0.004, -0.004], r: [0, 0, -side * 0.03], s: [sx * 1.1, sy * 1.08, sz * 1.1],
    })]);
  }
  // Fills the part line at the back of the crown.
  out.push([L.hair, 'hair', put(sphere(1, 8, 6, Math.PI * 1.5 - 0.7, 1.4, 0, Math.PI * 0.34), {
    p: [0, y + 0.003, -0.005], s: [sx * 1.095, sy * 1.07, sz * 1.095],
  })]);
  // Sides and back of the head, open at the face.
  out.push([L.hair, 'hair', put(sphere(1, 16, 8, Math.PI / 2 + 0.72, Math.PI * 2 - 1.44, Math.PI * 0.28, Math.PI * 0.34), {
    p: [0, y + 0.002, -0.006], s: [sx * 1.13, sy * 1.08, sz * 1.11],
  })]);

  // The long fall: a closed crescent of hair hanging from the head over
  // the back. Columns run across, rows run down.
  //        y      rx     rz    half angle  thickness
  const tab = [
    [1.52, 0.11, 0.118, 2.0, 0.014],
    [1.46, 0.118, 0.124, 1.92, 0.024],
    [1.4, 0.13, 0.128, 1.62, 0.032],
    [1.34, 0.15, 0.132, 1.16, 0.036],
    [1.28, 0.168, 0.138, 0.86, 0.038],
    [1.22, 0.172, 0.143, 0.76, 0.038],
    [1.16, 0.17, 0.146, 0.73, 0.036],
    [1.1, 0.166, 0.145, 0.72, 0.032],
    [1.04, 0.16, 0.14, 0.71, 0.026],
  ];
  const nu = 20, nv = 30;
  const fall = (r) => surf(nu * 2, nv, (s, j) => {
    // First half: outer face across; second half: inner face back.
    const outer = s < 0.5;
    const u = outer ? -1 + s * 4 : 1 - (s - 0.5) * 4;
    const v = j / nv;
    const yEnd = 1.07 + 0.05 * u * u + 0.018 * Math.abs(Math.sin(u * Math.PI * 2.5));
    const yy = 1.53 - v * (1.53 - yEnd);
    const [rx, rz, phi, th] = lerpTable(tab, yy);
    const across = Math.sqrt(Math.max(0, 1 - u * u));
    // Big soft waves down the length, lock ridges, ends curled under.
    const wave = 0.011 * Math.sin(v * Math.PI * 4.6 + u * 1.2 - 0.6) * smooth(0.18, 0.45, v);
    const ridge = 0.006 * Math.sin(u * Math.PI * 3.5) * smooth(0.15, 0.5, v) + wave;
    const curl = 0.02 * smooth(0.82, 1, v);
    const thick = th * (0.35 + 0.65 * across) * (1 - 0.7 * smooth(0.85, 1, v));
    const k = 1 + r + ridge / rz - curl / rz - (outer ? 0 : thick / rz);
    const a = Math.PI + u * phi;
    return [Math.sin(a) * rx * k, yy, Math.cos(a) * rz * k];
  }, true, true);
  out.push([L.hair, 'hair', fall(0)]);

  // Face-framing layers from the part, past the cheeks, ending at the
  // collarbone with the ends turned out.
  for (const side of [1, -1]) {
    out.push([L.hair, 'hair', lock([
      [side * 0.02, 1.6, 0.075], [side * 0.074, 1.565, 0.085], [side * 0.1, 1.505, 0.07],
      [side * 0.112, 1.455, 0.035], [side * 0.104, 1.41, 0.045], [side * 0.118, 1.365, 0.05],
      [side * 0.13, 1.325, 0.04],
    ], (t) => 0.012 + 0.016 * Math.sin(Math.min(1, t * 1.6) * Math.PI / 2) - 0.012 * smooth(0.8, 1, t),
    (t) => 0.008 + 0.006 * Math.sin(t * Math.PI) - 0.005 * smooth(0.85, 1, t), 20)]);
  }
  // Under-layer that fills the gap between the front layers and the fall.
  for (const side of [1, -1]) {
    out.push([L.hairShade, 'hair', lock([
      [side * 0.085, 1.55, 0.02], [side * 0.106, 1.47, 0.03], [side * 0.112, 1.4, 0.025],
      [side * 0.122, 1.34, 0.015], [side * 0.132, 1.3, 0.0],
    ], (t) => 0.022 - 0.012 * smooth(0.7, 1, t), (t) => 0.01 - 0.006 * smooth(0.8, 1, t))]);
  }
  return out;
}
