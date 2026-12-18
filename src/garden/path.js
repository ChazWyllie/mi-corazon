// The winding path the two of you walk along. Positions on it are measured
// as `s`, the distance in meters from the start.
import * as THREE from 'three';

export const SPACING = 5.5; // meters between two stations
export const LEAD_IN = 3; // meters before the first station
export const PLAZA = 7; // meters from the last station to the heart tree
export const HALF_WIDTH = 1.15; // half the path width
export const SIDE = 2.1; // how far stations stand from the path center
const STEP = 0.25; // sample spacing

export function makePath(stationCount) {
  const heartS = LEAD_IN + (stationCount - 2) * SPACING + PLAZA;
  const endS = heartS;

  // Control points run away from the camera (-Z) and sway left and right.
  // Their arc length always exceeds the straight distance, so this is long enough.
  // Gentle bends: on a tall phone the view is narrow, so a sharp turn would
  // hide the next station.
  const points = [];
  const count = Math.ceil(endS / 9) + 3;
  for (let i = 0; i < count; i++) {
    const x = Math.sin(i * 0.7) * 2.6 + Math.sin(i * 0.29 + 1.3) * 1.6 - Math.sin(1.3) * 1.6;
    points.push(new THREE.Vector3(x, 0, -i * 9));
  }
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  curve.arcLengthDivisions = 4000;
  const total = curve.getLength();

  const n = Math.floor(endS / STEP) + 1;
  const px = new Float32Array(n);
  const pz = new Float32Array(n);
  const tx = new Float32Array(n);
  const tz = new Float32Array(n);
  const p = new THREE.Vector3();
  const t = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const u = Math.min(1, (i * STEP) / total);
    curve.getPointAt(u, p);
    curve.getTangentAt(u, t);
    const len = Math.hypot(t.x, t.z) || 1;
    px[i] = p.x; pz[i] = p.z; tx[i] = t.x / len; tz[i] = t.z / len;
  }

  // Position and direction at distance s, linearly interpolated.
  function frameAt(s, out = {}) {
    const f = Math.max(0, Math.min(n - 1.001, s / STEP));
    const i = Math.floor(f);
    const k = f - i;
    out.x = px[i] + (px[i + 1] - px[i]) * k;
    out.z = pz[i] + (pz[i + 1] - pz[i]) * k;
    let dx = tx[i] + (tx[i + 1] - tx[i]) * k;
    let dz = tz[i] + (tz[i + 1] - tz[i]) * k;
    const l = Math.hypot(dx, dz) || 1;
    out.tx = dx / l; out.tz = dz / l;
    // Right-hand side, seen walking forward.
    out.rx = -out.tz; out.rz = out.tx;
    return out;
  }

  // Distance along the path of the point closest to (x, z).
  function nearestS(x, z) {
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < n; i++) {
      const d = (px[i] - x) ** 2 + (pz[i] - z) ** 2;
      if (d < bestD) { bestD = d; best = i; }
    }
    return best * STEP;
  }

  // Distance from (x, z) to the path center line (coarse, for decoration).
  function distance(x, z) {
    let bestD = Infinity;
    for (let i = 0; i < n; i += 4) {
      const d = (px[i] - x) ** 2 + (pz[i] - z) ** 2;
      if (d < bestD) bestD = d;
    }
    return Math.sqrt(bestD);
  }

  return { frameAt, nearestS, distance, endS, heartS, samples: { px, pz, tx, tz, n, step: STEP } };
}

// Where each timeline node stands: distance along the path and side.
export function placeStations(timeline, path) {
  const f = {};
  return timeline.map((node, i) => {
    let s;
    let side = 0;
    if (node.kind === 'heart') {
      s = path.heartS;
    } else if (node.kind === 'start') {
      s = 0.8;
      side = -1;
    } else {
      s = LEAD_IN + (i - 1) * SPACING;
      side = i % 2 === 0 ? -1 : 1;
    }
    path.frameAt(s, f);
    const off = node.kind === 'heart' ? 0 : side * (node.kind === 'start' ? 1.9 : SIDE);
    const x = f.x + f.rx * off + (node.kind === 'heart' ? f.tx * 2.5 : 0);
    const z = f.z + f.rz * off + (node.kind === 'heart' ? f.tz * 2.5 : 0);
    // Face the path, turned a little back toward where she comes from so the
    // front is visible while approaching.
    let yaw;
    if (node.kind === 'heart') {
      yaw = Math.atan2(-f.tx, -f.tz);
    } else {
      const toPathX = -f.rx * side;
      const toPathZ = -f.rz * side;
      const lookX = toPathX * 0.8 - f.tx * 0.55;
      const lookZ = toPathZ * 0.8 - f.tz * 0.55;
      yaw = Math.atan2(lookX, lookZ);
    }
    // Where she stops to look at it: on the path, beside the station.
    const standS = node.kind === 'heart' ? Math.max(0, s - 1.2) : s;
    return { ...node, s: standS, x, z, yaw, side };
  });
}
