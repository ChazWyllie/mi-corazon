// Everything in the garden that isn't a station: sky, ground, the path,
// trees, flowers and fireflies.
import React from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { makeRng } from './rng.js';
import { glowTexture } from './textures.js';
import { HALF_WIDTH } from './path.js';

export const SKY = {
  top: '#060414',
  horizon: '#2b0f2c',
  below: '#12060f',
  fog: '#1f0b22',
};

const noop = () => null;

function Sky() {
  const ref = React.useRef();
  const { camera } = useThree();
  const material = React.useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      top: { value: new THREE.Color(SKY.top) },
      horizon: { value: new THREE.Color(SKY.horizon) },
      below: { value: new THREE.Color(SKY.below) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 top;
      uniform vec3 horizon;
      uniform vec3 below;
      varying vec3 vDir;
      void main() {
        float h = vDir.y;
        vec3 c = h > 0.0
          ? mix(horizon, top, smoothstep(0.0, 0.55, h))
          : mix(horizon, below, smoothstep(0.0, -0.15, h));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  }), []);
  useFrame(() => ref.current.position.copy(camera.position));
  return (
    <mesh ref={ref} material={material} raycast={noop} renderOrder={-1}>
      <sphereGeometry args={[110, 24, 16]} />
    </mesh>
  );
}

function Stars() {
  const geometry = React.useMemo(() => {
    const rng = makeRng(7);
    const count = 900;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Upper hemisphere, denser toward the top.
      const u = rng() * Math.PI * 2;
      const v = Math.acos(1 - rng() * 0.95);
      const r = 100;
      pos[i * 3] = r * Math.sin(v) * Math.cos(u);
      pos[i * 3 + 1] = r * Math.cos(v) + 4;
      pos[i * 3 + 2] = r * Math.sin(v) * Math.sin(u);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  const ref = React.useRef();
  const { camera } = useThree();
  useFrame(() => ref.current.position.copy(camera.position));
  return (
    <points ref={ref} geometry={geometry} raycast={noop}>
      <pointsMaterial color="#fff6e8" size={1.6} sizeAttenuation={false} fog={false} transparent opacity={0.85} depthWrite={false} />
    </points>
  );
}

function Moon() {
  const ref = React.useRef();
  const { camera } = useThree();
  useFrame(() => ref.current.position.copy(camera.position));
  return (
    <group ref={ref}>
      <group position={[-32, 44, -72]}>
        <mesh raycast={noop}>
          <sphereGeometry args={[3.3, 20, 14]} />
          <meshBasicMaterial color="#fff3dc" fog={false} />
        </mesh>
        <sprite scale={[33, 33, 1]} raycast={noop}>
          <spriteMaterial map={glowTexture()} color="#f6d7ff" transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
        </sprite>
      </group>
    </group>
  );
}

// Rolling ground, flat near the path so nothing pokes through it.
function Ground({ path, onTap }) {
  const geometry = React.useMemo(() => {
    const { px, pz, n } = path.samples;
    let minZ = Infinity, maxZ = -Infinity;
    for (let i = 0; i < n; i++) { minZ = Math.min(minZ, pz[i]); maxZ = Math.max(maxZ, pz[i]); }
    const depth = maxZ - minZ + 160;
    const g = new THREE.PlaneGeometry(220, depth, 70, Math.round(depth / 3));
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, (minZ + maxZ) / 2);
    const pos = g.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const rng = makeRng(3);
    const greens = ['#0f2117', '#13281b', '#17301f', '#112319', '#1a2a1d'].map((c) => new THREE.Color(c));
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const d = path.distance(x, z);
      // Flat near the path and behind the start (where the camera begins).
      const lift = THREE.MathUtils.smoothstep(d, HALF_WIDTH + 1.5, 10) * THREE.MathUtils.smoothstep(-z, -4, 8);
      const h = (Math.sin(x * 0.11) * Math.cos(z * 0.09) * 0.9 + Math.sin(x * 0.31 + z * 0.17) * 0.3) * lift;
      pos.setY(i, Math.max(-0.05, h) - 0.02);
      const c = greens[Math.floor(rng() * greens.length)];
      colors.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, [path]);
  return (
    <mesh geometry={geometry} onClick={onTap}>
      <meshStandardMaterial vertexColors flatShading roughness={1} />
    </mesh>
  );
}

// Stone path ribbon, lighter in the middle.
function PathRibbon({ path, onTap }) {
  const geometry = React.useMemo(() => {
    const { px, pz, tx, tz, n } = path.samples;
    const across = 5;
    const verts = [];
    const colors = [];
    const index = [];
    const center = new THREE.Color('#7a6552');
    const edge = new THREE.Color('#3f3129');
    const rng = makeRng(11);
    for (let i = 0; i < n; i += 2) {
      const rx = -tz[i];
      const rz = tx[i];
      for (let j = 0; j < across; j++) {
        const k = j / (across - 1) * 2 - 1; // -1 .. 1
        const w = HALF_WIDTH * (1 + (rng() - 0.5) * 0.12);
        verts.push(px[i] + rx * k * w, 0.02, pz[i] + rz * k * w);
        const c = edge.clone().lerp(center, 1 - Math.abs(k) ** 2).multiplyScalar(0.9 + rng() * 0.2);
        colors.push(c.r, c.g, c.b);
      }
    }
    const rows = verts.length / 3 / across;
    for (let r = 0; r < rows - 1; r++) {
      for (let j = 0; j < across - 1; j++) {
        const a = r * across + j;
        const b = a + across;
        index.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  }, [path]);
  return (
    <mesh geometry={geometry} onClick={onTap}>
      <meshStandardMaterial vertexColors roughness={0.95} polygonOffset polygonOffsetFactor={-1} />
    </mesh>
  );
}

// Scatter helper: points in a band around the path, away from stations.
function scatter(path, stations, { count, seed, min, max, clearStations = 0, clearStart = false }) {
  const rng = makeRng(seed);
  const { px, pz, n } = path.samples;
  const out = [];
  let guard = 0;
  while (out.length < count && guard++ < count * 40) {
    const i = Math.floor(rng() * n);
    const a = rng() * Math.PI * 2;
    const r = min + rng() * (max - min);
    const x = px[i] + Math.cos(a) * r;
    const z = pz[i] + Math.sin(a) * r;
    const d = path.distance(x, z);
    if (d < min || d > max) continue;
    // Keep the area behind the start clear: the camera begins there.
    if (clearStart && z > -2 && Math.abs(x) < 12) continue;
    if (clearStations && stations.some((s) => (s.x - x) ** 2 + (s.z - z) ** 2 < clearStations ** 2)) continue;
    out.push({ x, z, r: rng(), r2: rng(), r3: rng() });
  }
  return out;
}

function Instanced({ geometry, material, items, place, colors }) {
  const ref = React.useRef();
  React.useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const p = new THREE.Vector3();
    const s = new THREE.Vector3();
    const e = new THREE.Euler();
    items.forEach((it, i) => {
      const t = place(it);
      p.set(t.x, t.y, t.z);
      e.set(0, t.ry || 0, t.rz || 0);
      q.setFromEuler(e);
      s.set(t.sx, t.sy, t.sz ?? t.sx);
      m.compose(p, q, s);
      ref.current.setMatrixAt(i, m);
      if (colors) ref.current.setColorAt(i, colors(it));
    });
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
    ref.current.computeBoundingSphere();
  }, [items, place, colors]);
  return <instancedMesh ref={ref} args={[geometry, material, items.length]} raycast={noop} />;
}

function Trees({ path, stations }) {
  const data = React.useMemo(() => {
    const items = scatter(path, stations, { count: 150, seed: 21, min: 5.5, max: 42, clearStations: 3, clearStart: true });
    const pines = items.filter((it) => it.r < 0.55);
    const rounds = items.filter((it) => it.r >= 0.55);
    const leaf = ['#0f3a2c', '#144032', '#1b4a35', '#0d3326', '#23503a'].map((c) => new THREE.Color(c));
    return {
      pines, rounds, all: items,
      trunk: new THREE.CylinderGeometry(0.12, 0.2, 1, 5),
      pine: new THREE.ConeGeometry(1, 1, 7),
      round: new THREE.IcosahedronGeometry(1, 0),
      bark: new THREE.MeshStandardMaterial({ color: '#2b1c14', roughness: 1, flatShading: true }),
      leaves: new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }),
      leafColor: (it) => leaf[Math.floor(it.r2 * leaf.length)],
    };
  }, [path, stations]);
  const trunkPlace = React.useCallback((it) => {
    const h = 1.2 + it.r3 * 1.4;
    return { x: it.x, y: h / 2, z: it.z, sx: 1, sy: h };
  }, []);
  const pinePlace = React.useCallback((it) => {
    const h = 3.2 + it.r3 * 3.5;
    return { x: it.x, y: 1.4 + it.r3 * 1.2 + h / 2, z: it.z, sx: 1.1 + it.r2 * 0.9, sy: h, ry: it.r * 6 };
  }, []);
  const roundPlace = React.useCallback((it) => {
    const s = 1.3 + it.r3 * 1.3;
    return { x: it.x, y: 1.4 + it.r3 * 1.2 + s * 0.8, z: it.z, sx: s, sy: s * 1.05, ry: it.r2 * 6 };
  }, []);
  return (
    <>
      <Instanced geometry={data.trunk} material={data.bark} items={data.all} place={trunkPlace} />
      <Instanced geometry={data.pine} material={data.leaves} items={data.pines} place={pinePlace} colors={data.leafColor} />
      <Instanced geometry={data.round} material={data.leaves} items={data.rounds} place={roundPlace} colors={data.leafColor} />
    </>
  );
}

function Bushes({ path, stations }) {
  const data = React.useMemo(() => {
    const leaf = ['#16402c', '#1d4a33', '#123726', '#244f39'].map((c) => new THREE.Color(c));
    return {
      items: scatter(path, stations, { count: 160, seed: 33, min: HALF_WIDTH + 1.6, max: 11, clearStations: 1.4, clearStart: true }),
      geo: new THREE.IcosahedronGeometry(0.55, 0),
      mat: new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }),
      color: (it) => leaf[Math.floor(it.r2 * leaf.length)],
    };
  }, [path, stations]);
  const place = React.useCallback((it) => {
    const s = 0.6 + it.r3 * 0.9;
    return { x: it.x, y: s * 0.3, z: it.z, sx: s * 1.2, sy: s * 0.8, ry: it.r * 6 };
  }, []);
  return <Instanced geometry={data.geo} material={data.mat} items={data.items} place={place} colors={data.color} />;
}

// Small glowing flowers along the path edges.
function Flowers({ path, stations }) {
  const data = React.useMemo(() => {
    const petals = ['#ff8fa8', '#ffd1dc', '#ff5c7a', '#fff1e6', '#e8a3ff', '#ffb36b'].map((c) => new THREE.Color(c));
    return {
      items: scatter(path, stations, { count: 520, seed: 44, min: HALF_WIDTH + 0.25, max: 5.5, clearStations: 0.7 }),
      geo: new THREE.IcosahedronGeometry(0.09, 0),
      mat: new THREE.MeshBasicMaterial(),
      color: (it) => petals[Math.floor(it.r2 * petals.length)],
    };
  }, [path, stations]);
  const place = React.useCallback((it) => {
    const s = 0.7 + it.r3 * 0.8;
    return { x: it.x, y: 0.12 + it.r * 0.2, z: it.z, sx: s, sy: s * 0.7 };
  }, []);
  return <Instanced geometry={data.geo} material={data.mat} items={data.items} place={place} colors={data.color} />;
}

function Fireflies({ path, stations }) {
  const count = 70;
  const ref = React.useRef();
  const base = React.useMemo(() => scatter(path, stations, { count, seed: 55, min: 1.5, max: 9 }), [path, stations]);
  const geometry = React.useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    return g;
  }, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const pos = geometry.attributes.position;
    base.forEach((b, i) => {
      pos.setXYZ(
        i,
        b.x + Math.sin(t * 0.4 + b.r * 20) * 0.8,
        0.7 + b.r2 * 1.8 + Math.sin(t * 0.9 + b.r3 * 10) * 0.35,
        b.z + Math.cos(t * 0.35 + b.r2 * 20) * 0.8,
      );
    });
    pos.needsUpdate = true;
    ref.current.material.opacity = 0.75 + Math.sin(t * 2.3) * 0.15;
  });
  return (
    <points ref={ref} geometry={geometry} raycast={noop} frustumCulled={false}>
      <pointsMaterial map={glowTexture()} color="#ffe08a" size={0.35} transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
}

export function World({ path, stations, onTap }) {
  return (
    <>
      <color attach="background" args={[SKY.fog]} />
      <fog attach="fog" args={[SKY.fog, 16, 70]} />
      <hemisphereLight args={['#8a7bc9', '#2a1418', 1.4]} />
      <directionalLight position={[-40, 60, -30]} intensity={1.3} color="#c9d2ff" />
      <Sky />
      <Stars />
      <Moon />
      <Ground path={path} onTap={onTap} />
      <PathRibbon path={path} onTap={onTap} />
      <Trees path={path} stations={stations} />
      <Bushes path={path} stations={stations} />
      <Flowers path={path} stations={stations} />
      <Fireflies path={path} stations={stations} />
    </>
  );
}
