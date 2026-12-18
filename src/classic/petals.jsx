// Drifting petals, hearts, and sparkle particles
// Painterly stylized rose petals & tulip/lily silhouettes falling gently
import React from 'react';

function Petal({ delay, duration, left, size, type, rotate, drift }) {
  // type: 'rose' | 'tulip' | 'lily' | 'heart'
  const petalSvgs = {
    rose: (
      <svg viewBox="0 0 40 40" width={size} height={size} style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.35))' }}>
        <defs>
          <radialGradient id={`rg-${type}-${size}`} cx="35%" cy="30%">
            <stop offset="0%" stopColor="#F4A5A5" />
            <stop offset="40%" stopColor="#C8102E" />
            <stop offset="100%" stopColor="#5C0010" />
          </radialGradient>
        </defs>
        <path d="M20 4 C 32 8, 36 20, 32 30 C 28 36, 20 38, 14 34 C 6 28, 6 16, 12 10 C 15 6, 18 4, 20 4 Z"
              fill={`url(#rg-${type}-${size})`} />
        <path d="M16 14 C 20 12, 25 15, 26 22" stroke="#4A0008" strokeWidth="0.6" fill="none" opacity="0.4" />
      </svg>
    ),
    tulip: (
      <svg viewBox="0 0 40 40" width={size} height={size} style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.35))' }}>
        <defs>
          <linearGradient id={`tg-${size}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E63946" />
            <stop offset="100%" stopColor="#6B0010" />
          </linearGradient>
        </defs>
        <path d="M20 6 C 14 10, 12 18, 14 26 C 15 30, 18 33, 20 33 C 22 33, 25 30, 26 26 C 28 18, 26 10, 20 6 Z"
              fill={`url(#tg-${size})`} />
        <path d="M20 8 C 18 14, 18 22, 20 30" stroke="#3A0008" strokeWidth="0.6" fill="none" opacity="0.4" />
      </svg>
    ),
    lily: (
      <svg viewBox="0 0 40 40" width={size} height={size} style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }}>
        <defs>
          <radialGradient id={`lg-${size}`} cx="50%" cy="40%">
            <stop offset="0%" stopColor="#FFF8F0" />
            <stop offset="60%" stopColor="#F4E8D8" />
            <stop offset="100%" stopColor="#C9A875" />
          </radialGradient>
        </defs>
        <path d="M20 4 C 16 12, 10 16, 8 24 C 10 18, 16 16, 20 22 C 24 16, 30 18, 32 24 C 30 16, 24 12, 20 4 Z"
              fill={`url(#lg-${size})`} />
        <circle cx="20" cy="22" r="1.5" fill="#8B4000" opacity="0.5" />
      </svg>
    ),
    heart: (
      <svg viewBox="0 0 40 40" width={size} height={size} style={{ filter: 'drop-shadow(0 2px 6px rgba(200,16,46,0.5))' }}>
        <defs>
          <radialGradient id={`hg-${size}`} cx="35%" cy="30%">
            <stop offset="0%" stopColor="#FF6B7A" />
            <stop offset="50%" stopColor="#C8102E" />
            <stop offset="100%" stopColor="#5C0010" />
          </radialGradient>
        </defs>
        <path d="M20 34 C 8 26, 4 18, 8 12 C 12 7, 18 9, 20 14 C 22 9, 28 7, 32 12 C 36 18, 32 26, 20 34 Z"
              fill={`url(#hg-${size})`} />
      </svg>
    ),
  };

  return (
    <div style={{
      position: 'absolute',
      left: `${left}%`,
      top: -60,
      animation: `petalFall ${duration}s linear ${delay}s infinite`,
      opacity: 0,
      // custom properties consumed by keyframes
      ['--drift']: `${drift}px`,
      ['--rot']: `${rotate}deg`,
    }}>
      <div style={{
        animation: `petalSpin ${duration * 0.5}s ease-in-out ${delay}s infinite alternate`,
        transformOrigin: 'center',
      }}>
        {petalSvgs[type]}
      </div>
    </div>
  );
}

function PetalLayer({ count = 18, frontLayer = false }) {
  // Deterministic-ish pseudo-random so layout doesn't re-shuffle
  const petals = React.useMemo(() => {
    const types = ['rose', 'tulip', 'lily', 'heart'];
    const arr = [];
    for (let i = 0; i < count; i++) {
      const seed = i * 7919 + (frontLayer ? 31 : 0);
      const r = (n) => ((Math.sin(seed + n) + 1) / 2);
      arr.push({
        id: i,
        left: r(1) * 100,
        size: 18 + r(2) * (frontLayer ? 28 : 18),
        duration: 10 + r(3) * 12,
        delay: -r(4) * 20,
        type: types[Math.floor(r(5) * types.length)],
        rotate: (r(6) - 0.5) * 720,
        drift: (r(7) - 0.5) * 120,
      });
    }
    return arr;
  }, [count, frontLayer]);

  return (
    <div style={{
      position: 'absolute', inset: 0, pointerEvents: 'none',
      overflow: 'hidden', zIndex: frontLayer ? 3 : 1,
    }}>
      {petals.map(p => <Petal key={p.id} {...p} />)}
    </div>
  );
}

// Sparkle burst — emitted when a heart is tapped
function SparkleBurst({ x, y, onDone }) {
  React.useEffect(() => {
    const t = setTimeout(onDone, 1400);
    return () => clearTimeout(t);
  }, [onDone]);

  const particles = React.useMemo(() => {
    const arr = [];
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const dist = 40 + Math.random() * 30;
      arr.push({
        id: i,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist,
        delay: Math.random() * 0.1,
      });
    }
    return arr;
  }, []);

  return (
    <div style={{
      position: 'absolute', left: x, top: y, pointerEvents: 'none',
      zIndex: 10, width: 0, height: 0,
    }}>
      {particles.map(p => (
        <div key={p.id} style={{
          position: 'absolute',
          width: 4, height: 4, borderRadius: '50%',
          background: 'radial-gradient(circle, #FFE8B0 0%, #E8C9A0 50%, transparent 80%)',
          boxShadow: '0 0 8px #FFE8B0, 0 0 16px #E8C9A0',
          animation: `sparkleFly 1.2s ease-out ${p.delay}s forwards`,
          ['--dx']: `${p.dx}px`,
          ['--dy']: `${p.dy}px`,
        }} />
      ))}
      {/* central heart bloom */}
      <div style={{
        position: 'absolute', left: -24, top: -24,
        animation: 'heartBloom 1.2s ease-out forwards',
      }}>
        <svg width="48" height="48" viewBox="0 0 40 40">
          <path d="M20 34 C 8 26, 4 18, 8 12 C 12 7, 18 9, 20 14 C 22 9, 28 7, 32 12 C 36 18, 32 26, 20 34 Z"
                fill="#C8102E" />
        </svg>
      </div>
    </div>
  );
}

export { Petal, PetalLayer, SparkleBurst };
