import { useEffect, useRef, useState } from 'react';
import { DeckIcon } from './ui';

// Two spin wheels (decade and category) and the Face-Off deck slot machine.
// The server decides where everything lands; this only draws it.
const COLORS = {
  "'50s": '#FF7A3C', "'60s": '#7A4DFF', "'70s": '#16A36F', "'80s": '#D4229C', "'90s": '#2F6BFF', '2000s': '#FFC94A', '2010s': '#C8324F', '2020s': '#3DD5F0',
  Music: '#D4229C', Movies: '#FFC94A', TV: '#2F6BFF', Sports: '#16A36F', News: '#7A4DFF', 'Pop Culture': '#FF7A3C',
};
const DARK_TEXT = new Set(['#FFC94A', '#3DD5F0', '#FF7A3C']);
const GROW_WAIT = 350;
const GROW = 1100; // with the wait, just under GROW_MS on the server
const DURS = [3400, 4200];
const WHEEL_MS = DURS[1];
export const WHEEL_TIMES = DURS; // when the decade and category wheels land

const still = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const even = (n) => Array(n).fill(1 / n);
const pt = (r, deg) => `${(r * Math.cos((deg * Math.PI) / 180)).toFixed(2)} ${(r * Math.sin((deg * Math.PI) / 180)).toFixed(2)}`;
// the same little offset every time for one spin, so it never lands dead centre
const offset = (id, k) => { let h = k * 97; for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) % 9973; return (h / 9973 - 0.5) * 0.56; };

function restAngle(weights, idx, nudge) {
  const before = weights.slice(0, idx).reduce((s, x) => s + x, 0);
  return -((before + weights[idx] * (0.5 + nudge)) * 360);
}

function Wheel({ items, weights, angle, dur, moving, hit, size, label }) {
  let at = 0;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div style={{ position: 'relative', width: size, height: size, borderRadius: '50%', boxShadow: '0 0 34px rgba(47,107,255,.5)' }}>
        <svg width={size} height={size} viewBox="-100 -100 200 200" role="img" aria-label={`${label} wheel: ${items.join(', ')}${hit !== null ? `. Landed on ${items[hit]}` : ''}`}
          style={{ display: 'block', transform: `rotate(${angle}deg)`, transition: moving ? `transform ${dur}ms cubic-bezier(.12,.66,.16,1)` : 'none', willChange: 'transform' }}>
          {items.map((name, i) => {
            const a0 = at * 360;
            at += weights[i];
            const a1 = at * 360;
            const span = a1 - a0;
            const mid = (a0 + a1) / 2;
            const fill = COLORS[name] || '#2F6BFF';
            const two = name === 'Pop Culture' && span > 48;
            const lines = two ? ['POP', 'CULTURE'] : [name.startsWith("'") || /^\d/.test(name) ? name : name.toUpperCase()];
            const len = Math.max(...lines.map((x) => x.length));
            const fs = Math.min(27, 59 / (0.47 * len), (105 * Math.sin((Math.min(span, 120) * Math.PI) / 360) * (two ? 0.62 : 0.95)));
            const d = items.length === 1 ? 'M -96 0 A 96 96 0 1 1 96 0 A 96 96 0 1 1 -96 0 Z' : `M 0 0 L ${pt(96, a0)} A 96 96 0 ${span > 180 ? 1 : 0} 1 ${pt(96, a1)} Z`;
            return (
              <g key={name} opacity={hit !== null && hit !== i ? 0.38 : 1}>
                <path d={d} fill={fill} stroke="#050820" strokeWidth="1.6" strokeLinejoin="round" />
                <g transform={`rotate(${mid})`} style={{ fontFamily: "'Barlow Condensed', sans-serif", fontStyle: 'italic', fontWeight: 800, fontSize: fs, fill: DARK_TEXT.has(fill) ? '#0A1033' : '#FFFFFF' }}>
                  {lines.map((t, k) => <text key={t} x="81" y={(k - (lines.length - 1) / 2) * fs * 0.92} textAnchor="end" dominantBaseline="central">{t}</text>)}
                </g>
              </g>
            );
          })}
        </svg>
        <svg aria-hidden="true" width={size} height={size} viewBox="-100 -100 200 200" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <circle r="97.5" fill="none" stroke="#3DE1FF" strokeWidth="3" />
          <circle r="15" fill="#050820" stroke="#FFFFFF" strokeWidth="3" />
          <path d="M 89 0 L 112 -11 L 112 11 Z" fill="#FFFFFF" stroke="#050820" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="label">{label}</div>
    </div>
  );
}

// mode: 'idle' (waiting), 'grow' (votes are in: voted slices swell, then wait), 'spin', 'rest' (landed)
export default function Wheels({ wheels, spin, mode, size = 300, gap = 44, onDone }) {
  const nD = wheels.decades.length;
  const nT = wheels.topics.length;
  const goal = { d: wheels.decadeW || even(nD), t: wheels.topicW || even(nT) };
  const hitD = spin ? wheels.decades.indexOf(spin.decade) : -1;
  const hitT = spin ? wheels.topics.indexOf(spin.topic) : -1;
  const restD = hitD >= 0 ? restAngle(goal.d, hitD, offset(spin.id, 1)) : 0;
  const restT = hitT >= 0 ? restAngle(goal.t, hitT, offset(spin.id, 2)) : 0;
  const [grow, setGrow] = useState(mode === 'rest' || mode === 'spin' ? 1 : 0); // 0 = even slices, 1 = voted sizes
  const [step, setStep] = useState(mode === 'rest' ? 'landed' : 'wait');
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    let raf = 0;
    let t = 0;
    if (mode === 'grow') {
      if (still()) { setGrow(1); return undefined; }
      t = setTimeout(() => {
        const t0 = performance.now();
        const frame = (now) => {
          const k = Math.min(1, (now - t0) / GROW);
          setGrow(1 - (1 - k) ** 3);
          if (k < 1) raf = requestAnimationFrame(frame);
        };
        raf = requestAnimationFrame(frame);
      }, GROW_WAIT);
    } else if (mode === 'spin') {
      if (still()) { setStep('landed'); if (done.current) done.current(); return undefined; }
      raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => setStep('spin')); });
      t = setTimeout(() => { setStep('landed'); if (done.current) done.current(); }, WHEEL_MS + 120);
    }
    return () => { cancelAnimationFrame(raf); clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spin?.id, mode]);

  const mix = (list, n) => list.map((x) => (1 - grow) / n + grow * x);
  const turned = step !== 'wait';
  const landed = step === 'landed';
  return (
    <div style={{ display: 'flex', gap, alignItems: 'center' }}>
      <Wheel label="DECADE" items={wheels.decades} weights={mix(goal.d, nD)} size={size} dur={DURS[0]} moving={step === 'spin'} angle={turned ? 360 * 6 + restD : 0} hit={landed && hitD >= 0 ? hitD : null} />
      <Wheel label="CATEGORY" items={wheels.topics} weights={mix(goal.t, nT)} size={size} dur={DURS[1]} moving={step === 'spin'} angle={turned ? 360 * 7 + restT : 0} hit={landed && hitT >= 0 ? hitT : null} />
    </div>
  );
}

// ─── Face-Off: one reel of deck names ────────────────────────────────────────
export const DECK_MS = 3800;
const ROW = 104;

// mode: 'idle' (waiting for the host), 'spin', 'rest' (landed)
export function DeckSlot({ spin, mode }) {
  const n = spin.items.length;
  const LAPS = Math.max(3, Math.ceil(26 / n));
  const end = (LAPS - 1) * n + (spin.idx ?? 0);
  const [pos, setPos] = useState(mode === 'rest' ? end : 1);
  const [stopped, setStopped] = useState(mode === 'rest');
  useEffect(() => {
    if (mode === 'idle') return undefined;
    if (mode === 'rest' || still()) { setPos(end); setStopped(true); return undefined; }
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setPos(end)));
    const t = setTimeout(() => setStopped(true), DECK_MS);
    return () => { cancelAnimationFrame(raf); clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spin.id, mode]);
  return (
    <div className="reel" style={{ width: 600, height: ROW * 3 }}>
      <div style={{ transform: `translateY(${-(pos - 1) * ROW}px)`, transition: stopped ? 'none' : `transform ${DECK_MS - 100}ms cubic-bezier(.14,.7,.2,1)`, willChange: 'transform' }}>
        {Array.from({ length: (LAPS + 1) * n }).map((_, k) => {
          const it = spin.items[k % n];
          const hit = stopped && k === end;
          const name = it.name.toUpperCase();
          return (
            <div key={k} className="pc" style={{ height: ROW, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, padding: '0 24px', fontSize: name.length > 22 ? 34 : name.length > 16 ? 42 : 52, lineHeight: 1, color: hit ? '#FFFFFF' : 'rgba(205,215,255,.6)', textShadow: hit ? '0 0 18px rgba(61,225,255,.9), 0 0 40px rgba(47,107,255,.7)' : 'none' }}>
              <DeckIcon icon={it.icon} size={66} /><span>{name}</span>
            </div>
          );
        })}
      </div>
      <div className="reel-shade" />
      <div className="reel-line" style={{ top: ROW, height: ROW }} />
    </div>
  );
}
