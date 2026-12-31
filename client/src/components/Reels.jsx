import { useEffect, useMemo, useRef, useState } from 'react';

const GAME_ITEMS = [['trivia', 'SPIN\nTRIVIA'], ['faceoff', 'FACE-OFF'], ['huddle', 'TEAM\nHUDDLE']];
const DECADES = ["'50s", "'60s", "'70s", "'80s", "'90s", '2000s', '2010s', '2020s'];
const TOPICS = ['Music', 'Movies', 'TV', 'Sports', 'News', 'Pop Culture'];
const TOPIC_LABEL = { 'Pop Culture': 'POP\nCULTURE' };
const DURS = [2.0, 2.6, 3.2];
const REPS = 7;
export const SPIN_ANIM_MS = 3350;

// Slot-machine reels: GAME | DECADE | TOPIC. They spin whenever spin.id changes.
// Each round plays one game, so in a match the GAME reel is hidden.
export default function Reels({ spin, animate = true, onStart, onDone, w = 220, h = 110, hideGame = false }) {
  const defs = useMemo(() => [
    { label: 'GAME', fs: Math.round(h * 0.36), items: GAME_ITEMS.map((x) => x[1]), idx: GAME_ITEMS.findIndex((x) => x[0] === spin.game) },
    { label: 'DECADE', fs: Math.round(h * 0.65), items: DECADES, idx: DECADES.indexOf(spin.decade) },
    { label: 'TOPIC', fs: Math.round(h * 0.36), items: TOPICS.map((t) => TOPIC_LABEL[t] || t.toUpperCase()), idx: TOPICS.indexOf(spin.topic) },
  ].slice(hideGame ? 1 : 0), [spin.game, spin.decade, spin.topic, h, hideGame]);

  const target = defs.map((d) => Math.max(0, d.idx));
  const [st, setSt] = useState(() => ({ pos: target, copy: [1, 1, 1], anim: false, spinning: false }));
  const lastId = useRef(null);
  const cbs = useRef({ onStart, onDone });
  cbs.current = { onStart, onDone };

  useEffect(() => {
    if (lastId.current === spin.id) return undefined;
    lastId.current = spin.id;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!animate || reduce) {
      setSt({ pos: target, copy: [1, 1, 1], anim: false, spinning: false });
      cbs.current.onDone && cbs.current.onDone();
      return undefined;
    }
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => {
      setSt({ pos: target, copy: [3, 4, 5], anim: true, spinning: true });
      cbs.current.onStart && cbs.current.onStart();
    }));
    const t = setTimeout(() => {
      setSt({ pos: target, copy: [1, 1, 1], anim: false, spinning: false });
      cbs.current.onDone && cbs.current.onDone();
    }, SPIN_ANIM_MS);
    return () => { cancelAnimationFrame(raf); clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spin.id]);

  return (
    <div style={{ display: 'flex', gap: 20 }}>
      {defs.map((d, i) => {
        const n = d.items.length;
        const at = st.copy[i] * n + st.pos[i];
        const y = -(at - 1) * h;
        return (
          <div key={d.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <div className="reel" style={{ width: w, height: h * 3 }}>
              <div style={{ transform: `translateY(${y}px)`, transition: st.anim ? `transform ${DURS[i]}s cubic-bezier(.18,.72,.24,1.04)` : 'none', willChange: 'transform' }}>
                {Array.from({ length: REPS * n }).map((_, k) => {
                  const hit = !st.spinning && k === at;
                  return (
                    <div key={k} className="reel-item pc" style={{
                      height: h, fontSize: d.fs,
                      color: hit ? '#FFFFFF' : 'rgba(205,215,255,.6)',
                      textShadow: hit ? '0 0 18px rgba(61,225,255,.9), 0 0 40px rgba(47,107,255,.7)' : 'none',
                    }}>{d.items[k % n]}</div>
                  );
                })}
              </div>
              <div className="reel-shade" />
              <div className="reel-line" style={{ top: h, height: h }} />
            </div>
            <div className="label">{d.label}</div>
          </div>
        );
      })}
    </div>
  );
}
