import { useEffect, useRef, useState } from 'react';
import { serverNow } from '../socket';

export const fmt = (n) => (Number(n) || 0).toLocaleString('en-US');

export function Crown({ size = 24, color = '#FFC94A' }) {
  return (
    <svg width={size} height={Math.round(size * 0.79)} viewBox="0 0 28 22" aria-hidden="true" style={{ flex: 'none' }}>
      <path d="M2 20h24l2-14-7 5-7-9-7 9-7-5z" fill={color} />
    </svg>
  );
}

// The TV draws everything on a 1280×720 stage, scaled to fit the screen.
export function Stage({ children }) {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / 1280, window.innerHeight / 720));
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  return (
    <div className="stage-wrap">
      <div className="stage pt-bg" style={{ transform: `scale(${scale})` }}>
        <div className="beam l" />
        <div className="beam r" />
        {children}
      </div>
    </div>
  );
}

// Total length of the current countdown, measured the first time we see its deadline.
export function useTotal(deadline) {
  const ref = useRef({ d: null, t: 1 });
  if (ref.current.d !== deadline) ref.current = { d: deadline, t: Math.max(1, (deadline || 0) - serverNow()) };
  return ref.current.t;
}

export function TimerRing({ deadline, now, size = 116 }) {
  const total = useTotal(deadline);
  const rem = deadline ? Math.max(0, deadline - now) : 0;
  const frac = Math.min(1, rem / total);
  const secs = Math.ceil(rem / 1000);
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', flex: 'none',
      background: `conic-gradient(var(--cyan) 0 ${frac * 50}%, var(--magenta) ${frac * 50}% ${frac * 100}%, rgba(255,255,255,.12) ${frac * 100}% 100%)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 26px rgba(61,225,255,.4)',
    }}>
      <div className="pc" style={{
        width: size - 22, height: size - 22, borderRadius: '50%', background: '#070C30',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(size * 0.48),
        color: secs <= 3 && deadline ? '#FF8FE0' : '#fff',
      }}>{deadline ? secs : '–'}</div>
    </div>
  );
}

export function Logo({ size = 44 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div className="pc" style={{ fontSize: size, lineHeight: 1 }}>HOT SEAT</div>
      <div className="bar-underline" style={{ width: size * 4 }} />
    </div>
  );
}

export function teamTint(color) {
  return color === '#FF3EC8' ? '#FFB4EC' : '#A9F1FF';
}

export function TeamPanel({ view, teamId, width = 220 }) {
  const t = view.teams.find((x) => x.id === teamId);
  if (!t) return null;
  const tint = teamTint(t.color);
  const king = view.king && view.king.team === t.id ? view.king : null;
  const upNext = t.lineup.slice(0, 3);
  const onDeck = !king && t.lineup.find((p) => p.connected) || t.lineup[0];
  return (
    <div className="glass" style={{ width, flex: 'none', borderColor: t.color, overflow: 'hidden', boxShadow: `0 0 30px ${t.color}40` }}>
      <div style={{ height: 6, background: t.color }} />
      <div style={{ padding: '10px 18px 16px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        {!/^team\b/i.test(t.name) && <div className="label" style={{ color: tint }}>Team</div>}
        <div className="pc" style={{ fontSize: t.name.length > 10 ? 28 : 34, lineHeight: 1, overflowWrap: 'anywhere' }}>{t.name.toUpperCase()}</div>
        <div className="pc" style={{ fontSize: 62, lineHeight: 0.95 }}>{fmt(t.score)}</div>
        <div style={{ height: 1.5, background: `${tint}55`, margin: '8px 0 4px' }} />
        {king ? (
          <>
            <div className="label" style={{ color: tint }}>The King</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Crown /><span style={{ fontSize: 23, fontWeight: 700, lineHeight: 1.1 }}>{king.name}</span></div>
            <div style={{ fontSize: 16, color: 'var(--ink-2)' }}>{king.streak} straight {king.streak === 1 ? 'win' : 'wins'}</div>
          </>
        ) : (
          <>
            <div className="label" style={{ color: tint }}>On deck</div>
            <div style={{ fontSize: 23, fontWeight: 700, lineHeight: 1.1 }}>{onDeck ? onDeck.name : '—'}</div>
          </>
        )}
        <div className="label" style={{ color: tint, marginTop: 8 }}>Up next</div>
        <div style={{ fontSize: 17, lineHeight: 1.4, color: 'var(--ink-2)' }}>
          {upNext.length ? upNext.map((p) => <div key={p.pid} style={{ opacity: p.connected ? 1 : 0.45 }}>{p.name}</div>) : '—'}
        </div>
      </div>
    </div>
  );
}

export function LowerThird({ tab = 'UP NOW', main, right }) {
  return (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'stretch', height: 64, borderRadius: 12, overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,.45)', flex: 'none' }}>
      <div className="pc" style={{ background: 'var(--blue)', padding: '0 24px', display: 'flex', alignItems: 'center', fontSize: 26, letterSpacing: '.06em' }}>{tab}</div>
      <div className="pc" style={{ flex: 1, minWidth: 0, background: '#F4F6FF', color: '#0A1033', display: 'flex', alignItems: 'center', padding: '0 26px', fontSize: 34, whiteSpace: 'nowrap', overflow: 'hidden' }}>{main}</div>
      {right && <div style={{ background: '#0A1033', padding: '0 24px', display: 'flex', alignItems: 'center', gap: 10, fontSize: 19, fontWeight: 600, letterSpacing: '.06em', whiteSpace: 'nowrap' }}>{right}</div>}
    </div>
  );
}

export function Chip({ children, strong }) {
  return (
    <div className="pc" style={{
      fontSize: 22, letterSpacing: '.04em', borderRadius: 8, padding: strong ? '7px 18px' : '6px 18px',
      background: strong ? 'var(--blue)' : 'rgba(10,18,64,.85)', border: strong ? 0 : '1.5px solid var(--cyan)',
    }}>{children}</div>
  );
}

// A Face-Off clue: an uploaded or built-in picture, a fill-in-the-blank text card, or an emoji.
export function FoPicture({ fo, size = 300, textWidth, round = false }) {
  if (!fo) return null;
  if (fo.img) {
    return (
      <div className="pop" key={fo.img} style={{
        width: size, height: size, borderRadius: round ? '50%' : size * 0.12, flex: 'none',
        background: 'radial-gradient(circle, #24359C, #0A1240 72%)', border: '3px solid var(--cyan)',
        boxShadow: '0 0 50px rgba(61,225,255,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
      }}>
        <img src={fo.img} alt="" draggable={false} style={{ width: '82%', height: '82%', objectFit: 'contain', filter: 'drop-shadow(0 6px 14px rgba(0,0,0,.45))' }} />
      </div>
    );
  }
  if (fo.text) {
    const w = textWidth || size * 1.9;
    // size the type so the whole clue fits the card: area ≈ 0.9 · fontSize² · characters
    const len = Math.max(6, fo.text.length);
    const inner = w * 0.86, h = size * 0.85;
    const fs = Math.round(Math.max(size * 0.09, Math.min(size * 0.24, Math.sqrt((inner * h) / (0.9 * len)))));
    return (
      <div className="pop" key={fo.text} style={{
        width: w, minHeight: size * 0.8, maxWidth: '100%', padding: `${Math.round(w * 0.05)}px ${Math.round(w * 0.06)}px`, borderRadius: 22, flex: 'none',
        background: 'linear-gradient(160deg, #1E2C8A, #0A1240)', border: '3px solid var(--cyan)', boxShadow: '0 0 50px rgba(61,225,255,.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', whiteSpace: 'pre-line',
        fontSize: fs, fontWeight: 700, lineHeight: 1.2, color: '#fff',
      }}>{fo.text}</div>
    );
  }
  return (
    <div className="pop" key={fo.emoji} style={{ width: size, height: size, borderRadius: '50%', background: 'radial-gradient(circle, #1E2C8A, #0A1240 70%)', border: '3px solid var(--cyan)', boxShadow: '0 0 50px rgba(61,225,255,.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.57 }}>{fo.emoji}</div>
  );
}

// A deck's icon: a picture path or an emoji.
export function DeckIcon({ icon, size = 64 }) {
  if (!icon) return <span style={{ fontSize: size * 0.8 }}>🖼️</span>;
  if (String(icon).startsWith('/')) return <img src={icon} alt="" style={{ width: size, height: size, objectFit: 'contain' }} />;
  return <span style={{ fontSize: size }}>{icon}</span>;
}
