// Dev-only page for checking looks up close: `npm run dev`, then open
// /lookbook.html?her=<id>&him=<id> (the pair holding hands) or
// /lookbook.html?solo=her&her=<id> (one figure). Views: pair, game, front,
// three, side, back, face; pick with &v=<view> or window.__look.setView().
// Not part of the built site.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Couple, Figure, RealFigure, useFigureRefs } from './Couple.jsx';
import { makeRig, stepRig } from './people.js';
import { loadVariant, pickedIds, VARIANT_IDS } from './variants/index.js';

const q = new URLSearchParams(location.search);
const solo = q.get('solo');
const S = 5; // where the pair stands on the straight test path

const path = {
  endS: 100, heartS: 100,
  frameAt(s, o = {}) { o.x = 0; o.z = s; o.tx = 0; o.tz = 1; o.rx = -1; o.rz = 0; return o; },
};

// [camera position, look at, vertical fov] for a figure of height h.
const SOLO_VIEWS = {
  front: (h) => [[0, h * 0.55, 3.7], [0, h * 0.5, 0], 34],
  three: (h) => [[2.2, h * 0.62, 3.0], [0, h * 0.5, 0], 34],
  side: (h) => [[3.7, h * 0.55, 0], [0, h * 0.5, 0], 34],
  back: (h) => [[0, h * 0.6, -3.7], [0, h * 0.5, 0], 34],
  face: (h) => [[0.3, h - 0.14, 0.82], [0, h - 0.16, 0], 28],
};
const PAIR_VIEWS = {
  pair: [[0, 1.15, S + 4.4], [0, 0.92, S], 34],
  game: [[0.7, 2.7, S - 3.4], [0, 1.0, S + 1.2], 50],
};

function Cam({ view, height }) {
  const { camera } = useThree();
  React.useEffect(() => {
    const v = solo ? (SOLO_VIEWS[view] || SOLO_VIEWS.front)(height) : PAIR_VIEWS[view] || PAIR_VIEWS.pair;
    camera.position.set(...v[0]);
    camera.lookAt(...v[1]);
    camera.fov = v[2];
    camera.updateProjectionMatrix();
  }, [camera, view, height]);
  return null;
}

function Solo({ look }) {
  return look.gltf ? <SoloReal look={look} /> : <SoloPoly look={look} />;
}

function SoloPoly({ look }) {
  const parts = React.useMemo(() => look.build(), [look]);
  const refs = useFigureRefs();
  return <Figure parts={parts} dims={look.dims} refs={refs} />;
}

function SoloReal({ look }) {
  const rig = React.useMemo(() => makeRig(look.gltf, look), [look]);
  const refs = useFigureRefs();
  useFrame((_, dt) => stepRig(rig, 0, 0, Math.min(dt, 0.05)));
  return <RealFigure rig={rig} refs={refs} />;
}

function stats(look) {
  if (look.gltf) {
    let draws = 0;
    let tris = 0;
    look.gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      draws++;
      tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
    });
    return { id: look.id, label: look.label, draws, materials: draws, triangles: Math.round(tris) };
  }
  const parts = look.build();
  let draws = 0;
  let tris = 0;
  const mats = new Set();
  for (const list of Object.values(parts)) {
    for (const { geo, mat } of list) {
      draws++;
      mats.add(mat);
      tris += geo.attributes.position.count / 3;
    }
  }
  return { id: look.id, label: look.label, draws, materials: mats.size, triangles: Math.round(tris) };
}

function App() {
  const [looks, setLooks] = React.useState(null);
  const [error, setError] = React.useState(null);
  const [view, setView] = React.useState(q.get('v') || (solo ? 'front' : 'pair'));
  const walk = React.useRef({
    s: S, target: S, him: S, dir: 1, moving: false, pendingOpen: null,
    facing: null, nearSide: 0, nearKind: null,
  });
  React.useEffect(() => {
    const ids = pickedIds();
    Promise.all([loadVariant(ids.her), loadVariant(ids.him)])
      .then(([her, him]) => {
        setLooks({ her, him });
        window.__look = {
          ids, all: VARIANT_IDS, setView,
          stats: () => ({ her: stats(her), him: stats(him) }),
          ready: true,
        };
      })
      .catch((e) => { setError(String(e && e.stack || e)); window.__look = { error: String(e) }; });
  }, []);
  if (error) return <pre style={{ color: '#fbb', padding: 16, whiteSpace: 'pre-wrap' }}>{error}</pre>;
  if (!looks) return null;
  const one = solo === 'him' ? looks.him : looks.her;
  return (
    <Canvas flat dpr={[1, 2]} camera={{ position: [0, 1.3, 9] }}>
      <color attach="background" args={['#1f0b22']} />
      <hemisphereLight args={['#8a7bc9', '#2a1418', 1.4]} />
      <directionalLight position={[-40, 60, -30]} intensity={1.3} color="#c9d2ff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, solo ? 0 : S]}>
        <circleGeometry args={[30, 48]} />
        <meshStandardMaterial color="#26331f" roughness={1} />
      </mesh>
      {solo
        ? <Solo look={one} />
        : <Couple walk={walk} path={path} stations={[]} onArrive={() => {}} onNearest={() => {}} her={looks.her} him={looks.him} />}
      <Cam view={view} height={one.dims ? one.dims.height : one.height} />
    </Canvas>
  );
}

// Reuse the root when hot reload runs this module again.
const el = document.getElementById('root');
el.__root = el.__root || createRoot(el);
el.__root.render(<App />);
