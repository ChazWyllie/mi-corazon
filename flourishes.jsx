// Ornate decorative flourishes — frames, dividers, corner scrolls
// Used to give the velvet/ornate romantic aesthetic

function Flourish({ width = 180, color = '#E8C9A0', style = {} }) {
  return (
    <svg viewBox="0 0 200 24" width={width} height={width * 24 / 200} style={style}>
      <g fill="none" stroke={color} strokeWidth="0.8" strokeLinecap="round">
        {/* center diamond */}
        <path d="M100 4 L108 12 L100 20 L92 12 Z" fill={color} fillOpacity="0.3" />
        <circle cx="100" cy="12" r="2" fill={color} />
        {/* left flourish */}
        <path d="M92 12 C 80 12, 70 8, 60 12 C 50 16, 40 12, 30 12 C 22 12, 16 10, 10 12" />
        <path d="M30 12 C 28 10, 26 8, 24 10" />
        <path d="M30 12 C 28 14, 26 16, 24 14" />
        <path d="M60 12 C 58 9, 56 7, 54 9" />
        <path d="M60 12 C 58 15, 56 17, 54 15" />
        <circle cx="10" cy="12" r="1.5" fill={color} />
        <circle cx="24" cy="12" r="1" fill={color} />
        {/* right flourish (mirror) */}
        <path d="M108 12 C 120 12, 130 8, 140 12 C 150 16, 160 12, 170 12 C 178 12, 184 10, 190 12" />
        <path d="M170 12 C 172 10, 174 8, 176 10" />
        <path d="M170 12 C 172 14, 174 16, 176 14" />
        <path d="M140 12 C 142 9, 144 7, 146 9" />
        <path d="M140 12 C 142 15, 144 17, 146 15" />
        <circle cx="190" cy="12" r="1.5" fill={color} />
        <circle cx="176" cy="12" r="1" fill={color} />
      </g>
    </svg>
  );
}

function CornerScroll({ size = 48, color = '#E8C9A0', flip = false }) {
  return (
    <svg viewBox="0 0 60 60" width={size} height={size} style={{
      transform: flip ? 'scaleX(-1)' : 'none',
    }}>
      <g fill="none" stroke={color} strokeWidth="0.8" strokeLinecap="round">
        <path d="M4 4 L 4 20 C 4 28, 10 32, 18 32 C 26 32, 30 28, 30 22 C 30 18, 27 15, 23 15 C 20 15, 18 17, 18 20" />
        <path d="M4 4 L 20 4 C 28 4, 32 10, 32 18" />
        <circle cx="18" cy="20" r="1.2" fill={color} />
        <path d="M4 4 L 12 12" strokeWidth="1.2" />
        <circle cx="4" cy="4" r="1.5" fill={color} />
      </g>
    </svg>
  );
}

function OrnateFrame({ children, color = '#E8C9A0', style = {} }) {
  return (
    <div style={{ position: 'relative', padding: 20, ...style }}>
      <div style={{
        position: 'absolute', inset: 8,
        border: `0.5px solid ${color}`,
        borderRadius: 2,
        opacity: 0.4,
      }} />
      <div style={{
        position: 'absolute', inset: 12,
        border: `0.5px solid ${color}`,
        borderRadius: 2,
        opacity: 0.6,
      }} />
      <div style={{ position: 'absolute', top: -2, left: -2 }}><CornerScroll color={color} /></div>
      <div style={{ position: 'absolute', top: -2, right: -2 }}><CornerScroll color={color} flip /></div>
      <div style={{ position: 'absolute', bottom: -2, left: -2, transform: 'scaleY(-1)' }}><CornerScroll color={color} /></div>
      <div style={{ position: 'absolute', bottom: -2, right: -2, transform: 'scale(-1,-1)' }}><CornerScroll color={color} /></div>
      <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>
    </div>
  );
}

// Single painterly rose — big hero illustration, stylized
function BigRose({ size = 120, style = {} }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} style={style}>
      <defs>
        <radialGradient id="rose-core" cx="45%" cy="40%">
          <stop offset="0%" stopColor="#FFC0C8" />
          <stop offset="30%" stopColor="#E63946" />
          <stop offset="70%" stopColor="#8B0000" />
          <stop offset="100%" stopColor="#3A0008" />
        </radialGradient>
        <radialGradient id="rose-petal" cx="40%" cy="35%">
          <stop offset="0%" stopColor="#F08090" />
          <stop offset="50%" stopColor="#C8102E" />
          <stop offset="100%" stopColor="#5C0010" />
        </radialGradient>
      </defs>
      {/* outer petals */}
      <path d="M60 12 C 30 18, 14 45, 22 75 C 28 95, 48 108, 70 105 C 95 100, 108 78, 106 55 C 104 32, 88 14, 60 12 Z"
            fill="url(#rose-petal)" opacity="0.85" />
      {/* middle petal layer */}
      <path d="M60 24 C 38 28, 28 50, 34 72 C 40 88, 56 96, 72 92 C 90 88, 98 70, 94 52 C 90 34, 78 22, 60 24 Z"
            fill="url(#rose-petal)" />
      {/* inner bud */}
      <path d="M60 36 C 46 38, 40 54, 46 68 C 50 78, 62 82, 72 78 C 82 74, 84 62, 80 52 C 76 42, 68 34, 60 36 Z"
            fill="url(#rose-core)" />
      {/* core curl */}
      <path d="M60 46 C 54 50, 54 60, 60 64 C 66 68, 72 62, 70 56 C 68 50, 64 46, 60 46 Z"
            fill="url(#rose-core)" />
      {/* shine */}
      <ellipse cx="48" cy="40" rx="8" ry="4" fill="#FFC0C8" opacity="0.3" transform="rotate(-25 48 40)" />
    </svg>
  );
}

// Painterly tulip
function BigTulip({ size = 100, style = {} }) {
  return (
    <svg viewBox="0 0 100 140" width={size} height={size * 1.4} style={style}>
      <defs>
        <linearGradient id="tulip-main" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F08090" />
          <stop offset="40%" stopColor="#C8102E" />
          <stop offset="100%" stopColor="#5C0010" />
        </linearGradient>
        <linearGradient id="tulip-stem" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4A5C1A" />
          <stop offset="100%" stopColor="#2A3A0A" />
        </linearGradient>
      </defs>
      {/* stem */}
      <path d="M50 60 Q 48 100, 50 138" stroke="url(#tulip-stem)" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* leaf */}
      <path d="M50 100 Q 30 90, 22 110 Q 30 115, 50 108 Z" fill="url(#tulip-stem)" />
      {/* back petal */}
      <path d="M50 14 C 36 20, 28 40, 34 62 C 38 72, 48 72, 50 70 C 52 72, 62 72, 66 62 C 72 40, 64 20, 50 14 Z"
            fill="url(#tulip-main)" opacity="0.8" />
      {/* left petal */}
      <path d="M50 18 C 40 24, 34 42, 38 60 C 40 66, 46 68, 50 64 L 50 20 Z"
            fill="url(#tulip-main)" />
      {/* right petal */}
      <path d="M50 18 C 60 24, 66 42, 62 60 C 60 66, 54 68, 50 64 L 50 20 Z"
            fill="url(#tulip-main)" opacity="0.92" />
      {/* center crease */}
      <path d="M50 24 Q 48 44, 50 62" stroke="#3A0008" strokeWidth="0.6" fill="none" opacity="0.5" />
    </svg>
  );
}

// Painterly lily — white with deep red accent
function BigLily({ size = 110, style = {} }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} style={style}>
      <defs>
        <radialGradient id="lily-petal" cx="50%" cy="50%">
          <stop offset="0%" stopColor="#FFFAF0" />
          <stop offset="60%" stopColor="#F4E8D8" />
          <stop offset="100%" stopColor="#B89868" />
        </radialGradient>
        <radialGradient id="lily-center" cx="50%" cy="50%">
          <stop offset="0%" stopColor="#FFD97D" />
          <stop offset="60%" stopColor="#C8102E" />
          <stop offset="100%" stopColor="#5C0010" />
        </radialGradient>
      </defs>
      {/* 6 petals radiating */}
      {[0, 60, 120, 180, 240, 300].map((rot, i) => (
        <g key={i} transform={`rotate(${rot} 60 60)`}>
          <path d="M60 60 C 52 50, 48 30, 54 12 C 58 4, 62 4, 66 12 C 72 30, 68 50, 60 60 Z"
                fill="url(#lily-petal)" opacity={i % 2 === 0 ? 0.95 : 0.85} />
          <path d="M60 16 Q 58 35, 60 55" stroke="#C8102E" strokeWidth="0.8" fill="none" opacity="0.4" />
        </g>
      ))}
      {/* center */}
      <circle cx="60" cy="60" r="12" fill="url(#lily-center)" />
      {/* stamens */}
      {[0, 72, 144, 216, 288].map((rot, i) => (
        <g key={i} transform={`rotate(${rot} 60 60)`}>
          <line x1="60" y1="60" x2="60" y2="48" stroke="#8B4000" strokeWidth="0.8" strokeLinecap="round" />
          <circle cx="60" cy="47" r="1.5" fill="#E8C9A0" />
        </g>
      ))}
    </svg>
  );
}

Object.assign(window, { Flourish, CornerScroll, OrnateFrame, BigRose, BigTulip, BigLily });
