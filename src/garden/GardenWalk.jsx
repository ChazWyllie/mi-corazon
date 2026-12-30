// "El paseo": the walkable night garden. Tap the path to walk there, tap a
// lantern or photo to walk to it and open it, drag to look around.
import React from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { LETTERS, UPCOMING } from '../data/letters.js';
import { MEMORIES } from '../data/memories.js';
import { buildTimeline } from './timeline.js';
import { makePath, placeStations } from './path.js';
import { World, SKY } from './World.jsx';
import { Station } from './Stations.jsx';
import { Couple } from './Couple.jsx';
import { FALLBACK, loadVariant, pickedIds } from './variants/index.js';
import { CameraRig } from './CameraRig.jsx';
import { Overlay } from './Overlay.jsx';

const DEV = typeof location !== 'undefined' && new URLSearchParams(location.search).has('dev');

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

// fps, draw calls and triangles, only with ?dev in the URL.
function DevStats({ out, walk, list }) {
  const { gl, camera } = useThree();
  // Handle for automated tests: positions of stations and the camera.
  React.useEffect(() => {
    window.__garden = { walk: walk.current, list, camera };
    return () => { delete window.__garden; };
  }, [walk, list, camera]);
  const acc = React.useRef({ frames: 0, time: 0 });
  useFrame((_, dt) => {
    const a = acc.current;
    a.frames++;
    a.time += dt;
    if (a.time >= 0.5 && out.current) {
      const r = gl.info.render;
      out.current.textContent = `${Math.round(a.frames / a.time)} fps · ${r.calls} draws · ${Math.round(r.triangles / 1000)}k tris · dpr ${gl.getPixelRatio()}`;
      a.frames = 0;
      a.time = 0;
    }
  });
  return null;
}

const ui = {
  pill: {
    background: 'rgba(20,4,8,0.72)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(232,201,160,0.35)',
    color: '#F4E8D8',
    fontFamily: "'Cormorant Garamond', serif",
  },
  round: {
    width: 44, height: 44, borderRadius: '50%', padding: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 24, lineHeight: 1, cursor: 'pointer', color: '#E8C9A0',
  },
};

const KIND_HINT = {
  letter: 'toca para abrir la carta',
  upcoming: 'una carta te espera',
  memory: 'toca para ver el recuerdo',
  heart: 'toca para abrir',
};

// The two looks to show, loaded before the couple appears.
function useLooks() {
  const [looks, setLooks] = React.useState(null);
  React.useEffect(() => {
    const ids = pickedIds();
    let live = true;
    // If a realistic model cannot load (a bad connection), fall back to the
    // low-poly pair so the walk still works.
    Promise.all([loadVariant(ids.her), loadVariant(ids.him)])
      .catch((e) => {
        console.error(e);
        return Promise.all([loadVariant(FALLBACK.her), loadVariant(FALLBACK.him)]);
      })
      .then(([her, him]) => { if (live) setLooks({ her, him }); })
      .catch((e) => console.error(e));
    return () => { live = false; };
  }, []);
  return looks;
}

export default function GardenWalk({ onExit }) {
  const stations = React.useMemo(() => {
    const timeline = buildTimeline({ letters: LETTERS, upcoming: UPCOMING, memories: MEMORIES });
    const path = makePath(timeline.length);
    return { path, list: placeStations(timeline, path) };
  }, []);
  const { path, list } = stations;

  const walk = React.useRef({
    s: 0, target: 0, him: 0, dir: 1, moving: false,
    pendingOpen: null, facing: null, orbit: 0, zoom: 1, dragging: false,
    nearSide: 0, nearKind: null, lastDrag: -1e9,
  });
  const [nearestId, setNearestId] = React.useState(null);
  const looks = useLooks();
  const [open, setOpen] = React.useState(null);
  const [walked, setWalked] = React.useState(false);
  const [lost, setLost] = React.useState(false);
  const [canvasKey, setCanvasKey] = React.useState(0);
  const statsRef = React.useRef();
  const webgl = React.useMemo(hasWebGL, []);

  const nearest = list.find((n) => n.id === nearestId) || null;

  const walkTo = React.useCallback((s, node = null) => {
    const w = walk.current;
    const target = Math.max(0, Math.min(path.heartS, s));
    if (node && Math.abs(w.s - target) < 0.6) {
      w.target = w.s;
      if (node.kind !== 'start') setOpen(node);
      return;
    }
    w.target = target;
    w.pendingOpen = node && node.kind !== 'start' ? node : null;
    setWalked(true);
  }, [path]);

  const onGroundTap = React.useCallback((e) => {
    if (e.delta > 12) return; // drag, not tap
    e.stopPropagation();
    walkTo(path.nearestS(e.point.x, e.point.z));
  }, [path, walkTo]);

  const onStationTap = React.useCallback((node) => walkTo(node.s, node), [walkTo]);
  const onArrive = React.useCallback((node) => setOpen(node), []);

  const step = (dir) => {
    const s = walk.current.target;
    const next = dir > 0
      ? list.find((n) => n.s > s + 0.6)
      : [...list].reverse().find((n) => n.s < s - 0.6);
    if (next) walkTo(next.s);
  };

  // Drag to look around; pinch to zoom.
  const pointers = React.useRef(new Map());
  const gesture = React.useRef(null);
  const onPointerDown = (e) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      gesture.current = { pinch: Math.hypot(a.x - b.x, a.y - b.y), zoom: walk.current.zoom };
    } else {
      gesture.current = { x: e.clientX, orbit: walk.current.orbit };
    }
  };
  const onPointerMove = (e) => {
    if (!pointers.current.has(e.pointerId) || !gesture.current) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const w = walk.current;
    const g = gesture.current;
    if (g.pinch && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      w.zoom = Math.max(0.55, Math.min(1.6, g.zoom * (g.pinch / d)));
    } else if (g.x !== undefined) {
      const dx = e.clientX - g.x;
      if (Math.abs(dx) > 6) w.dragging = true;
      w.orbit = Math.max(-1.6, Math.min(1.6, g.orbit - dx * 0.007));
    }
  };
  const onPointerUp = (e) => {
    pointers.current.delete(e.pointerId);
    walk.current.dragging = false;
    gesture.current = null;
  };

  const exit = (
    <button onClick={onExit} style={{
      ...ui.pill, position: 'absolute', zIndex: 20,
      top: 'calc(env(safe-area-inset-top, 0px) + 14px)', left: 14,
      borderRadius: 999, padding: '8px 14px', cursor: 'pointer',
      fontStyle: 'italic', fontSize: 13, letterSpacing: 1.5, color: '#E8C9A0',
    }}>‹ volver</button>
  );

  if (!webgl) {
    return (
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32, textAlign: 'center', color: '#F4E8D8', fontStyle: 'italic', fontSize: 18 }}>
        {exit}
        Este teléfono no puede mostrar el jardín en 3D.<br />Vuelve a la vista clásica.
      </div>
    );
  }

  return (
    <div style={{ position: 'absolute', inset: 0, background: SKY.fog }}>
      <div
        style={{ position: 'absolute', inset: 0, touchAction: 'none' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <Canvas
          key={canvasKey}
          flat
          dpr={[1, 2]}
          frameloop={open || lost ? 'never' : 'always'}
          camera={{ fov: 55, near: 0.1, far: 140, position: [0, 4, 6] }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); setLost(true); });
          }}
        >
          <World path={path} stations={list} onTap={onGroundTap} />
          {list.map((node) => (
            <Station key={node.id} node={node} active={node.id === nearestId} onTap={onStationTap} />
          ))}
          {looks && <Couple walk={walk} path={path} stations={list} onArrive={onArrive} onNearest={setNearestId} her={looks.her} him={looks.him} />}
          <CameraRig walk={walk} path={path} />
          {DEV && <DevStats out={statsRef} walk={walk} list={list} />}
        </Canvas>
      </div>

      {exit}

      {DEV && (
        <div ref={statsRef} style={{
          position: 'absolute', zIndex: 20, top: 'calc(env(safe-area-inset-top, 0px) + 62px)', left: 14,
          font: '11px ui-monospace, monospace', color: '#9f9', background: 'rgba(0,0,0,0.5)', padding: '3px 6px', borderRadius: 4,
        }} />
      )}

      {/* Bottom bar: previous / what's here / next */}
      <div style={{
        position: 'absolute', zIndex: 20, left: 0, right: 0,
        bottom: 'calc(env(safe-area-inset-bottom, 0px) + 18px)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '0 14px',
        pointerEvents: 'none',
      }}>
        <button aria-label="anterior" onClick={() => step(-1)} style={{ ...ui.pill, ...ui.round, pointerEvents: 'auto' }}>‹</button>
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', minWidth: 0 }}>
          {nearest ? (
            <button
              onClick={() => nearest.kind !== 'start' && walkTo(nearest.s, nearest)}
              style={{
                ...ui.pill, pointerEvents: 'auto', borderRadius: 14, padding: '8px 16px', cursor: 'pointer',
                textAlign: 'center', maxWidth: '100%', animation: 'fadeInUp 0.35s ease-out',
              }}
            >
              <div style={{ fontFamily: "'Pinyon Script', cursive", fontSize: 24, color: '#FFB0B8', lineHeight: 1.1 }}>{nearest.title}</div>
              <div style={{ fontStyle: 'italic', fontSize: 14, color: '#F4E8D8', opacity: 0.9, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{nearest.subtitle}</div>
              {KIND_HINT[nearest.kind] && (
                <div style={{ fontStyle: 'italic', fontSize: 10, color: '#E8C9A0', letterSpacing: 2, textTransform: 'uppercase', opacity: 0.7, marginTop: 3 }}>
                  {KIND_HINT[nearest.kind]}
                </div>
              )}
            </button>
          ) : null}
        </div>
        <button aria-label="siguiente" onClick={() => step(1)} style={{ ...ui.pill, ...ui.round, pointerEvents: 'auto' }}>›</button>
      </div>

      {!walked && (
        <div style={{
          position: 'absolute', zIndex: 20, left: 0, right: 0, display: 'flex', justifyContent: 'center',
          bottom: 'calc(env(safe-area-inset-bottom, 0px) + 110px)', pointerEvents: 'none',
        }}>
          <div style={{
            ...ui.pill, whiteSpace: 'nowrap', borderRadius: 999, padding: '8px 16px',
            fontStyle: 'italic', fontSize: 14, color: '#E8C9A0', animation: 'fadeInUp 0.8s ease-out 0.6s both',
          }}>
            toca el camino para caminar
          </div>
        </div>
      )}

      {open && <Overlay node={open} onClose={() => setOpen(null)} />}

      {lost && (
        <button
          onClick={() => { setLost(false); setCanvasKey((k) => k + 1); }}
          style={{ ...ui.pill, position: 'absolute', inset: 0, zIndex: 40, border: 'none', fontStyle: 'italic', fontSize: 18 }}
        >
          toca para volver al jardín
        </button>
      )}
    </div>
  );
}
