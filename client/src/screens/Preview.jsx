import { useEffect, useMemo, useState } from 'react';
import fixtures from '../preview/fixtures.json';
import { Stage } from '../components/ui';
import { useTicker } from '../socket';
import { Screen } from './Display';

// /preview: flip through every TV screen with sample data (← → keys, or tap the sides).
// /preview?s=vote opens one screen; add &clean=1 to hide the caption.
function rebase(view) {
  const v = JSON.parse(JSON.stringify(view));
  const shift = Date.now() - v.serverNow;
  v.serverNow += shift;
  if (v.deadline) v.deadline += shift;
  if (v.roundEndsAt) v.roundEndsAt += shift;
  return v;
}

export default function Preview() {
  const params = new URLSearchParams(window.location.search);
  const clean = params.get('clean') === '1';
  const [i, setI] = useState(() => Math.max(0, fixtures.findIndex((f) => f.name === params.get('s'))));
  const f = fixtures[i];
  const view = useMemo(() => rebase(f.view), [i]); // eslint-disable-line react-hooks/exhaustive-deps
  const now = useTicker(150);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') setI((x) => (x + 1) % fixtures.length);
      if (e.key === 'ArrowLeft') setI((x) => (x - 1 + fixtures.length) % fixtures.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('s', f.name);
    window.history.replaceState(null, '', url);
  }, [f.name]);

  return (
    <Stage>
      <Screen key={f.name} view={view} now={now} />
      {!clean && (
        <>
          <button aria-label="Previous screen" onClick={() => setI((x) => (x - 1 + fixtures.length) % fixtures.length)} style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '14%', background: 'transparent', border: 0, cursor: 'w-resize', zIndex: 30 }} />
          <button aria-label="Next screen" onClick={() => setI((x) => (x + 1) % fixtures.length)} style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: '14%', background: 'transparent', border: 0, cursor: 'e-resize', zIndex: 30 }} />
          <div style={{ position: 'absolute', left: '50%', bottom: 6, transform: 'translateX(-50%)', zIndex: 31, background: 'rgba(0,0,0,.75)', borderRadius: 999, padding: '4px 14px', fontSize: 13, whiteSpace: 'nowrap' }}>
            PREVIEW {i + 1}/{fixtures.length} · {f.title} · ← →
          </div>
        </>
      )}
    </Stage>
  );
}
