// Picks the mode from the URL: #paseo opens the walkable garden (loaded only
// when asked for, so the classic site stays light); anything else is classic.
import React from 'react';
import { MiCorazonApp } from './classic/App.jsx';
import { VELVET_BG } from './classic/scenes.jsx';

const GardenWalk = React.lazy(() => import('./garden/GardenWalk.jsx'));

const GARDEN_HASH = '#paseo';

function Loading() {
  return (
    <div style={{
      position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: VELVET_BG, color: '#E8C9A0', fontFamily: "'Cormorant Garamond', serif",
      fontStyle: 'italic', fontSize: 16, letterSpacing: 2,
    }}>preparando el jardín…</div>
  );
}

export function Root() {
  const [hash, setHash] = React.useState(() => location.hash);
  React.useEffect(() => {
    const onHash = () => setHash(location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  if (hash === GARDEN_HASH) {
    const exit = () => {
      history.pushState(null, '', location.pathname + location.search);
      setHash('');
    };
    return (
      <React.Suspense fallback={<Loading />}>
        <GardenWalk onExit={exit} />
      </React.Suspense>
    );
  }
  return <MiCorazonApp />;
}
