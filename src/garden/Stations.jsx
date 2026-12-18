// The things that stand along the path: letter lanterns, sealed (unlit)
// lanterns, photo easels, the start sign and the heart tree at the end.
import React from 'react';
import * as THREE from 'three';
import { useFrame, useLoader } from '@react-three/fiber';
import { glowTexture, signTexture } from './textures.js';
import { makeRng } from './rng.js';
import { photoUrl } from '../data/photos.js';
import {
  COLORS, mat, lanternFrameGeo, lanternGlassGeo, envelopeGeo, sealGeo, easelGeo, signGeo,
} from './models.js';

const noop = () => null;

function GlowSprite({ position, scale, color, opacity }) {
  return (
    <sprite position={position} scale={[scale, scale, 1]} raycast={noop}>
      <spriteMaterial map={glowTexture()} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} />
    </sprite>
  );
}

// Warm circle of light on the ground under a lit lantern.
function LightPool({ size = 4.2, opacity = 0.32 }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0.5]} raycast={noop} renderOrder={1}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial map={glowTexture()} color="#ff9a4a" transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
  );
}

function Lantern({ lit, active, withEnvelope }) {
  const glow = React.useRef();
  useFrame(({ clock }) => {
    if (!glow.current) return;
    const t = clock.elapsedTime;
    const base = active ? 2.6 : 1.9;
    const s = base + Math.sin(t * 2.1 + glow.current.id) * 0.08;
    glow.current.scale.set(s, s, 1);
  });
  return (
    <group>
      <mesh geometry={lanternFrameGeo()} material={mat.iron()} />
      <mesh geometry={lanternGlassGeo()} material={lit ? mat.lit() : mat.unlit()} />
      {withEnvelope && (
        <>
          <mesh geometry={envelopeGeo()} material={mat.envelope()} />
          <mesh geometry={sealGeo()} material={mat.seal()} />
        </>
      )}
      {lit && (
        <>
          <sprite ref={glow} position={[0, 1.96, 0.38]} raycast={noop}>
            <spriteMaterial map={glowTexture()} color={COLORS.glowWarm} transparent opacity={active ? 0.95 : 0.75} blending={THREE.AdditiveBlending} depthWrite={false} />
          </sprite>
          <LightPool opacity={active ? 0.42 : 0.3} />
        </>
      )}
      {!lit && active && <GlowSprite position={[0, 1.96, 0.38]} scale={1.2} color="#ffd6e0" opacity={0.35} />}
    </group>
  );
}

function PhotoOnEasel({ memory, active }) {
  const texture = useLoader(THREE.TextureLoader, photoUrl(memory.photo, 'sm'));
  React.useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
  }, [texture]);
  const aspect = texture.image ? texture.image.width / texture.image.height : 0.85;
  const h = 1.05;
  const w = h * aspect;
  return (
    <group position={[0, 1.38, 0.16]} rotation={[-0.14, 0, 0]}>
      <mesh position={[0, 0, -0.03]} material={mat.frame()}>
        <boxGeometry args={[w + 0.12, h + 0.12, 0.05]} />
      </mesh>
      <mesh raycast={noop}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={texture} toneMapped={false} color={active ? '#ffffff' : '#d9cfc6'} />
      </mesh>
    </group>
  );
}

function Easel({ memory, active }) {
  return (
    <group>
      <mesh geometry={easelGeo()} material={mat.wood()} />
      <React.Suspense fallback={null}>
        <PhotoOnEasel memory={memory} active={active} />
      </React.Suspense>
      <LightPool size={3.2} opacity={active ? 0.3 : 0.16} />
    </group>
  );
}

function StartSign({ title, subtitle }) {
  const texture = React.useMemo(() => signTexture(title, subtitle), [title, subtitle]);
  return (
    <group>
      <mesh geometry={signGeo()} material={mat.wood()} />
      <mesh position={[0, 1.15, 0]}>
        <boxGeometry args={[1.5, 0.75, 0.06]} />
        <meshStandardMaterial attach="material-0" color={COLORS.wood} />
        <meshStandardMaterial attach="material-1" color={COLORS.wood} />
        <meshStandardMaterial attach="material-2" color={COLORS.wood} />
        <meshStandardMaterial attach="material-3" color={COLORS.wood} />
        <meshBasicMaterial attach="material-4" map={texture} toneMapped={false} />
        <meshStandardMaterial attach="material-5" color={COLORS.wood} />
      </mesh>
    </group>
  );
}

// A tree whose crown is a heart made of small glowing leaves.
function HeartTree({ active }) {
  const ref = React.useRef();
  const leaves = React.useMemo(() => {
    const rng = makeRng(99);
    const pts = [];
    while (pts.length < 260) {
      const x = (rng() * 2 - 1) * 1.15;
      const y = (rng() * 2 - 1) * 1.15;
      // Heart curve: (x^2 + y^2 - 1)^3 - x^2 y^3 <= 0
      const yy = y + 0.15;
      if ((x * x + yy * yy - 1) ** 3 - x * x * yy ** 3 <= 0) {
        pts.push({ x: x * 1.9, y: y * 1.9, z: (rng() - 0.5) * 1.1, s: 0.6 + rng() * 0.7, c: rng() });
      }
    }
    return pts;
  }, []);
  const geo = React.useMemo(() => new THREE.IcosahedronGeometry(0.2, 0), []);
  const material = React.useMemo(() => new THREE.MeshBasicMaterial(), []);
  React.useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const colors = ['#ff4d6d', '#ff8fa3', '#c9184a', '#ffccd5', '#ff758f'].map((c) => new THREE.Color(c));
    leaves.forEach((l, i) => {
      m.makeScale(l.s, l.s, l.s);
      m.setPosition(l.x, l.y, l.z);
      ref.current.setMatrixAt(i, m);
      ref.current.setColorAt(i, colors[Math.floor(l.c * colors.length)]);
    });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.instanceColor.needsUpdate = true;
    ref.current.computeBoundingSphere();
  }, [leaves]);
  const crown = React.useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const beat = 1 + Math.max(0, Math.sin(t * 2.4)) ** 6 * 0.05;
    crown.current.scale.setScalar(beat);
  });
  return (
    <group>
      <mesh position={[0, 1.6, 0]} material={mat.wood()}>
        <cylinderGeometry args={[0.22, 0.42, 3.2, 7]} />
      </mesh>
      <group ref={crown} position={[0, 4.6, 0]}>
        <instancedMesh ref={ref} args={[geo, material, leaves.length]} raycast={noop} />
        <GlowSprite position={[0, 0, -0.4]} scale={active ? 11 : 9} color="#ff4d6d" opacity={0.5} />
      </group>
      <LightPool size={9} opacity={0.35} />
    </group>
  );
}

function StationBody({ node, active }) {
  switch (node.kind) {
    case 'letter': return <Lantern lit active={active} withEnvelope />;
    case 'upcoming': return <Lantern lit={false} active={active} withEnvelope={false} />;
    case 'memory': return <Easel memory={node.data} active={active} />;
    case 'start': return <StartSign title={node.title} subtitle={node.subtitle} />;
    case 'heart': return <HeartTree active={active} />;
    default: return null;
  }
}

// One station: its model plus a generous invisible tap target, since a
// thin lantern post is hard to hit with a finger.
const DRAW_DISTANCE = 62; // past this the fog has hidden it anyway

export function Station({ node, active, onTap }) {
  const big = node.kind === 'heart';
  const ref = React.useRef();
  useFrame(({ camera }) => {
    const d = Math.hypot(camera.position.x - node.x, camera.position.z - node.z);
    ref.current.visible = big || d < DRAW_DISTANCE;
  });
  return (
    <group ref={ref} position={[node.x, 0, node.z]} rotation={[0, node.yaw, 0]}>
      <StationBody node={node} active={active} />
      <mesh
        visible={false}
        position={[0, big ? 3 : 1.3, 0.1]}
        onClick={(e) => {
          if (e.delta > 12) return; // that was a drag, not a tap
          e.stopPropagation();
          onTap(node);
        }}
      >
        <cylinderGeometry args={[big ? 2.8 : 0.95, big ? 2.8 : 0.95, big ? 6 : 2.8, 8]} />
      </mesh>
    </group>
  );
}
