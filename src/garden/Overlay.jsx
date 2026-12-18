// Full-screen card shown when she opens a station. Reuses the classic
// letter cards and finale so both modes look the same.
import React from 'react';
import { LetterCard, UpcomingCard } from '../classic/cartas.jsx';
import { FinaleScene } from '../classic/scenes.jsx';
import { photoUrl } from '../data/photos.js';

function daysSince(iso) {
  const ms = Date.now() - new Date(iso + 'T00:00:00').getTime();
  return ms > 0 ? Math.floor(ms / 86400000) : null;
}

function MemoryCard({ memory }) {
  const days = memory.dateISO ? daysSince(memory.dateISO) : null;
  return (
    <div style={{
      background: 'linear-gradient(180deg, rgba(42,6,10,0.92) 0%, rgba(20,4,8,0.95) 100%)',
      border: '1px solid rgba(232,201,160,0.35)',
      borderRadius: 4,
      padding: 16,
      boxShadow: '0 20px 50px rgba(0,0,0,0.55)',
      animation: 'letterOpen 0.6s ease-out',
    }}>
      <img
        src={photoUrl(memory.photo)}
        alt={memory.title}
        decoding="async"
        style={{ width: '100%', display: 'block', border: '1px solid rgba(232,201,160,0.3)', marginBottom: 14 }}
      />
      <div style={{
        fontStyle: 'italic', fontSize: 11, color: '#E8C9A0', letterSpacing: 3,
        textTransform: 'uppercase', opacity: 0.7, marginBottom: 4,
      }}>· {memory.tag} ·</div>
      <h3 style={{ fontStyle: 'italic', fontSize: 28, color: '#F4E8D8', margin: '0 0 8px', lineHeight: 1.1, fontWeight: 400 }}>
        {memory.title}
      </h3>
      <p style={{ fontStyle: 'italic', fontSize: 16, color: 'rgba(244,232,216,0.85)', lineHeight: 1.5, margin: 0 }}>
        {memory.text}
      </p>
      {days !== null && (
        <div style={{
          fontStyle: 'italic', fontSize: 11, color: 'rgba(232,201,160,0.6)', letterSpacing: 2,
          textTransform: 'uppercase', marginTop: 10,
        }}>· hace {days} {days === 1 ? 'día' : 'días'} ·</div>
      )}
    </div>
  );
}

export function Overlay({ node, onClose }) {
  const closeRef = React.useRef();
  React.useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const isFinale = node.kind === 'heart';
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={node.title}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: 'absolute', inset: 0, zIndex: 30,
        background: isFinale ? 'rgba(10,2,5,0.94)' : 'rgba(10,2,5,0.72)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        padding: 'calc(env(safe-area-inset-top, 0px) + 64px) 16px calc(env(safe-area-inset-bottom, 0px) + 16px)',
        overflowY: isFinale ? 'hidden' : 'auto',
        WebkitOverflowScrolling: 'touch',
        touchAction: 'pan-y',
        overscrollBehavior: 'contain',
        animation: 'sceneFadeIn 0.35s ease-out',
        fontFamily: "'Cormorant Garamond', serif",
      }}
    >
      <button
        ref={closeRef}
        onClick={onClose}
        aria-label="cerrar"
        style={{
          position: 'fixed', zIndex: 31,
          top: 'calc(env(safe-area-inset-top, 0px) + 14px)', right: 14,
          width: 40, height: 40, borderRadius: '50%',
          background: 'rgba(20,4,8,0.75)', border: '1px solid rgba(232,201,160,0.5)',
          color: '#E8C9A0', fontSize: 20, lineHeight: 1, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0,
        }}
      >✕</button>

      {isFinale ? (
        <div style={{ position: 'absolute', inset: 0 }} onClick={onClose}>
          <FinaleScene />
        </div>
      ) : (
        <div style={{ width: '100%', maxWidth: 380, margin: 'auto 0' }}>
          {node.kind === 'letter' && <LetterCard letter={node.data} />}
          {node.kind === 'upcoming' && <UpcomingCard item={node.data} />}
          {node.kind === 'memory' && <MemoryCard memory={node.data} />}
        </div>
      )}
    </div>
  );
}
