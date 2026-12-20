// Building blocks for the characters. Each look lives in its own file in
// ./variants/ and uses these helpers: primitives are placed with put(), then
// build() merges them into one mesh per material, so a figure costs only a
// handful of draw calls.
//
// Every figure stands with its feet on y = 0 and faces +z. See
// variants/README.md for the full contract.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeRng } from './rng.js';

export { THREE, makeRng };

// Material settings per kind. glow is a small emissive in the base color
// that keeps true colors readable under the purple night light. A finish can
// also be an object with the same fields, for a one-off surface.
export const FINISH = {
  skin: { roughness: 0.65, glow: 0.22 },
  hair: { roughness: 0.6, glow: 0.12, side: 'double' },
  hairCurl: { roughness: 0.75, glow: 0.12, flatShading: true },
  dress: { roughness: 0.42, metalness: 0.12, glow: 0.2 },
  satin: { roughness: 0.38, metalness: 0.15, glow: 0.2 },
  cloth: { roughness: 0.85, glow: 0.16 },
  knit: { roughness: 0.95, glow: 0.16, flatShading: true },
  denim: { roughness: 0.9, glow: 0.14 },
  leather: { roughness: 0.45, metalness: 0.1, glow: 0.1 },
  dark: { roughness: 0.5, glow: 0 },
  gold: { roughness: 0.3, metalness: 0.6, glow: 0.35 },
  silver: { roughness: 0.25, metalness: 0.6, glow: 0.3 },
};

const materials = {};
export function material(color, finish) {
  const key = color + (typeof finish === 'string' ? finish : JSON.stringify(finish));
  if (!materials[key]) {
    const f = typeof finish === 'string' ? FINISH[finish] : finish;
    if (!f) throw new Error('unknown finish ' + finish);
    const c = new THREE.Color(color);
    materials[key] = new THREE.MeshStandardMaterial({
      color: c,
      roughness: f.roughness ?? 0.8,
      metalness: f.metalness || 0,
      flatShading: !!f.flatShading,
      emissive: c.clone().multiplyScalar(f.glow ?? 0.15),
      side: f.side === 'double' ? THREE.DoubleSide : THREE.FrontSide,
    });
  }
  return materials[key];
}

// Scale, rotate, then move a primitive. Keeps only position and normal so
// every piece can be merged.
export function put(geo, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] } = {}) {
  geo.scale(s[0], s[1], s[2]);
  geo.rotateX(r[0]);
  geo.rotateY(r[1]);
  geo.rotateZ(r[2]);
  geo.translate(p[0], p[1], p[2]);
  const g = geo.index ? geo.toNonIndexed() : geo;
  for (const name of Object.keys(g.attributes)) {
    if (name !== 'position' && name !== 'normal') g.deleteAttribute(name);
  }
  return g;
}

export const sphere = (r, w = 12, h = 9, ...rest) => new THREE.SphereGeometry(r, w, h, ...rest);
export const cyl = (top, bottom, height, seg = 10) => new THREE.CylinderGeometry(top, bottom, height, seg, 1, true);
// Points are [radius, y] from bottom to top; phi 0 is the front (+z).
export const lathe = (points, seg = 14, phiStart = 0, phiLength = Math.PI * 2) =>
  new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), seg, phiStart, phiLength);

// A part is a list of [color, finish, geometry]; the result is one mesh per
// material.
export function build(pieces) {
  const byMat = new Map();
  for (const [color, finish, geo] of pieces) {
    const m = material(color, finish);
    if (!byMat.has(m)) byMat.set(m, []);
    byMat.get(m).push(geo);
  }
  return [...byMat].map(([mat, geos]) => {
    const geo = mergeGeometries(geos);
    // A null here would break every frame; fail once, loudly, instead.
    if (!geo) throw new Error(`could not merge the pieces colored #${mat.color.getHexString()}`);
    return { mat, geo };
  });
}
