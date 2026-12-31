import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { useGame, useTicker } from '../socket';

import { Stage, TeamPanel, LowerThird, TimerRing, Crown, Logo, Chip, fmt, teamTint, FoPicture, DeckIcon } from '../components/ui';
import Reels from '../components/Reels';
import { unlockAudio, play, spinTicks, chime } from '../sound';

// "12:40 LEFT" for a round on a clock, "LIST 2 OF 5" for a round on a count
export function timeLeft(view, now) {
  const r = view.roundCounter;
  if (r) {
    if (!r.num || ['roundIntro', 'standings', 'finale'].includes(view.phase)) return null;
    return `${r.unit.toUpperCase()} ${r.num} OF ${Math.max(r.num, r.target)}`;
  }
  if (!view.roundEndsAt) return null;
  const ms = view.roundEndsAt - now;
  if (ms <= 0) return 'LAST TURN';
  return `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')} LEFT`;
}
export const roundOver = (view, now) => (view.roundCounter ? !!view.roundCounter.num && view.roundCounter.done >= view.roundCounter.target : !!view.roundEndsAt && now >= view.roundEndsAt);
export const roundTitle = (n, view) => (n === view.roundCount ? 'FINAL ROUND' : `ROUND ${n}`);
export const roundLength = (view) => (view.roundCounter ? `${view.roundCounter.target} ${view.roundCounter.unit}${view.roundCounter.target === 1 ? '' : 's'}` : `About ${view.settings.roundMins} minutes`);

const DUEL_PHASES = ['read', 'buzz', 'answer', 'steal', 'rescue', 'reveal'];

export default function Display() {
  const { view, connected } = useGame('display');
  const now = useTicker(150);
  const [started, setStarted] = useState(false);
  useSounds(view, started);

  const start = () => {
    unlockAudio();
    setStarted(true);
    const el = document.documentElement;
    if (el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().catch(() => {});
  };

  return (
    <Stage>
      {view ? <Screen view={view} now={now} /> : <Center><div className="pc" style={{ fontSize: 40 }}>Connecting…</div></Center>}
      {!started && (
        <button onClick={start} style={{ position: 'absolute', inset: 0, zIndex: 50, border: 0, cursor: 'pointer', background: 'rgba(5,8,32,.82)', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
          <Logo size={80} />
          <div className="pc" style={{ fontSize: 40, marginTop: 30 }}>CLICK TO START THE SHOW</div>
          <div style={{ fontSize: 20, color: 'var(--ink-2)' }}>Turns on sound and full screen</div>
        </button>
      )}
      {!connected && view && (
        <div className="pill quiet" style={{ position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)', zIndex: 40 }}>Reconnecting…</div>
      )}
    </Stage>
  );
}

function useSounds(view, on) {
  const prev = useRef(null);
  useEffect(() => {
    if (!view || !on) return;
    const key = view.phase + ':' + (view.cur?.id || '');
    if (prev.current === key) return;
    prev.current = key;
    const p = view.phase;
    if (p === 'spin') spinTicks(3300);
    if (p === 'answer') play('buzz');
    if (p === 'steal') play('wrong');
    if (p === 'reveal') play(view.result?.kind === 'duel' ? 'correct' : 'wrong');
    if (p === 'result' && view.result?.kind === 'faceoff') play('correct');
    if (p === 'huddleReveal' || p === 'standings' || p === 'finale') chime();
    if (p === 'vote' || p === 'huddle' || p === 'deck') chime();
  }, [view, on]);
}

function Center({ children }) {
  return <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>{children}</div>;
}

export function Screen({ view, now }) {
  const p = view.phase;
  const g = view.cur?.game;
  if (p === 'lobby') return <Lobby view={view} />;
  if (p === 'roundIntro') return <Arena view={view} lower={`${roundTitle(view.round, view)}  ·  ${(view.roundName || '').toUpperCase()}`}><RoundIntro view={view} /></Arena>;
  if (p === 'finale') return <Finale view={view} />;
  if (p === 'faceoff' || (p === 'foReady')) return <FaceOff view={view} now={now} />;
  if (DUEL_PHASES.includes(p) && (g === 'trivia' || g === 'ovy')) return <Duel view={view} now={now} />;
  if (p === 'huddleReveal') return <HuddleReveal view={view} />;
  if (p === 'spin') return <SpinArena key={view.cur?.spin?.id} view={view} />;
  let center = null;
  if (p === 'vote') center = <VoteCenter view={view} now={now} />;
  else if (p === 'ovy') center = <OvyCenter view={view} />;
  else if (p === 'ready') center = <ReadyCenter view={view} />;
  else if (p === 'deck') center = <DeckCenter view={view} now={now} />;
  else if (p === 'huddle' || p === 'huddleReview') center = <HuddleCenter view={view} now={now} />;
  else if (p === 'result') center = <ResultCard view={view} />;
  else if (p === 'standings') center = <Standings view={view} />;
  return <Arena view={view}>{center}</Arena>;
}

// ─── shared layouts ──────────────────────────────────────────────────────────
function Header({ view, right, middle }) {
  return (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 56, flex: 'none', alignSelf: 'stretch' }}>
      <Logo size={view.phase === 'lobby' ? 46 : 40} />
      {middle || (view.practice ? <div className="pill gold">PRACTICE · SCORES DON'T COUNT</div> : view.round > 0 && <RoundPill view={view} />)}
      <div style={{ minWidth: 160, display: 'flex', justifyContent: 'flex-end' }}>{right}</div>
    </div>
  );
}

function RoundPill({ view }) {
  const now = useTicker(1000);
  const left = view.phase === 'roundIntro' ? null : timeLeft(view, now);
  return (
    <div className="pill dark" style={{ color: left === 'LAST TURN' || (view.roundCounter?.num && view.roundCounter.num >= view.roundCounter.target) ? 'var(--gold)' : undefined }}>
      {roundTitle(view.round, view)}{view.roundCounter && left ? '' : ` · ${(view.roundName || '').toUpperCase()}`}{left ? ` · ${left}` : ''}{view.mult > 1 ? ' · DOUBLE POINTS' : ''}
    </div>
  );
}

function RoundIntro({ view }) {
  return (
    <>
      <div className="pill gold" style={{ fontSize: 20 }}>{roundTitle(view.round, view)}</div>
      <div className="pc pop" style={{ fontSize: 74, lineHeight: 1, textAlign: 'center', textShadow: '0 0 30px rgba(122,77,255,.6)' }}>{(view.roundName || '').toUpperCase()}</div>
      <div className="glass" style={{ padding: '16px 26px', display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 680 }}>
        {view.roundRules.map((r, i) => (
          <div key={i} style={{ fontSize: 22, lineHeight: 1.3, display: 'flex', gap: 14, alignItems: 'baseline' }}>
            <span className="pc" style={{ color: 'var(--cyan)', fontSize: 26, flex: 'none', width: 22, textAlign: 'center' }}>{i + 1}</span><span>{r}</span>
          </div>
        ))}
      </div>
      <div className="pill dark" style={{ fontSize: 17 }}>{roundLength(view).toUpperCase()} · STARTS WHEN THE HOST IS READY</div>
    </>
  );
}

function Arena({ view, children, lower, spinLanded }) {
  const c = view.cur;
  const landed = spinLanded || (view.phase !== 'spin' && view.phase !== 'vote');
  const mainText = lower || (c && landed
    ? (c.game === 'faceoff' ? 'FACE-OFF' : c.game === 'huddle' ? `TEAM HUDDLE  ·  ${c.decade}  ·  ${c.topic.toUpperCase()}` : `${c.label.toUpperCase()}  ·  ${c.decade}  ·  ${c.topic.toUpperCase()}`)
    : view.phase === 'vote' ? 'SILENT VOTE · NO TALKING' : 'AND THE REELS SAY…');
  return (
    <div style={{ position: 'absolute', inset: 0, padding: '22px 32px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Header view={view} right={view.settings.voteAt > 0 && view.king && view.king.streak >= view.settings.voteAt && c?.game === 'trivia' && (view.phase === 'vote' || view.phase === 'spin') ? <div className="pill" style={{ border: '2px solid var(--magenta)', boxShadow: '0 0 18px rgba(255,62,200,.45)' }}>CROWD POWER {Math.round((view.king.streak >= 4 ? 0.75 : view.king.streak >= 3 ? 0.6 : 0.4) * 100)}%</div> : null} />
      <div style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
        <TeamPanel view={view} teamId="A" />
        <div style={{ flex: 1, minWidth: 0, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>{children}</div>
        <TeamPanel view={view} teamId="B" />
      </div>
      <LowerThird main={view.phase === 'standings' ? `END OF ROUND ${view.round}` : mainText} right={<KingTag view={view} />} />
    </div>
  );
}

function KingTag({ view }) {
  if (!view.king) return <span style={{ color: 'var(--ink-3)' }}>THE THRONE IS EMPTY</span>;
  return (
    <>
      <Crown size={24} />
      <span>KING: {view.king.name.toUpperCase()}</span>
      {view.bounty > 0 && <span style={{ color: 'var(--gold)' }}>· BOUNTY {fmt(view.bounty)}</span>}
    </>
  );
}

function SeatNames({ view }) {
  const c = view.cur;
  if (!c?.a || !c?.b) return null;
  const color = (person) => view.teams.find((t) => t.id === person.team)?.color;
  return (
    <div className="pc" style={{ fontSize: 36, display: 'flex', alignItems: 'center', gap: 18 }}>
      <span style={{ color: color(c.a) }}>{c.a.name.toUpperCase()}</span>
      <span style={{ fontSize: 24, color: 'var(--ink-3)' }}>VS</span>
      <span style={{ color: color(c.b) }}>{c.b.name.toUpperCase()}</span>
    </div>
  );
}

// ─── lobby ───────────────────────────────────────────────────────────────────
function Lobby({ view }) {
  const [qr, setQr] = useState(null);
  const url = `${window.location.origin}/play`;
  useEffect(() => {
    QRCode.toDataURL(url, { margin: 1, width: 300, color: { dark: '#050820', light: '#FFFFFF' } }).then(setQr).catch(() => {});
  }, [url]);
  const count = view.teams.reduce((s, t) => s + t.members.length, 0);
  return (
    <div style={{ position: 'absolute', inset: 0, padding: '26px 40px 28px', display: 'flex', flexDirection: 'column', gap: 18 }}>
      <Header view={view} middle={<div className="pill dark">{count} {count === 1 ? 'PLAYER' : 'PLAYERS'} JOINED</div>} right={<div className="pill quiet">WAITING FOR THE HOST</div>} />
      <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 30, alignItems: 'stretch' }}>
        <div className="glass" style={{ width: 380, flex: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 }}>
          <div className="pc" style={{ fontSize: 40 }}>JOIN ON YOUR PHONE</div>
          <div style={{ background: '#fff', borderRadius: 18, padding: 12, width: 284, height: 284 }}>
            {qr && <img src={qr} alt="QR code to join" style={{ width: 260, height: 260, display: 'block' }} />}
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, textAlign: 'center', wordBreak: 'break-all' }}>{url.replace(/^https?:\/\//, '')}</div>
          <div style={{ fontSize: 16, color: 'var(--ink-2)', textAlign: 'center' }}>Scan with your camera, type your name, and you're in.</div>
        </div>
        <div style={{ flex: 1, minWidth: 0, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 20 }}>
          {view.teams.map((t) => (
            <div key={t.id} className="glass" style={{ borderColor: t.color, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <div style={{ height: 6, background: t.color }} />
              <div style={{ padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <div className="pc" style={{ fontSize: 42 }}>{t.name.toUpperCase()}</div>
                  <div className="label" style={{ color: teamTint(t.color) }}>{t.members.length} players</div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {t.members.map((m) => (
                    <div key={m.pid} className="pop" style={{ background: `${t.color}22`, border: `1.5px solid ${t.color}`, borderRadius: 999, padding: '9px 18px', fontSize: 26, fontWeight: 700, opacity: m.connected ? 1 : 0.45 }}>{m.name}</div>
                  ))}
                  {!t.members.length && <div style={{ color: 'var(--ink-3)', fontSize: 20 }}>Nobody yet</div>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <LowerThird tab="HOW IT WORKS" main="TWO TEAMS · ONE HOT SEAT · WIN THE CROWN, KEEP THE CROWN" />
    </div>
  );
}

// ─── vote / spin / ovy / deck ────────────────────────────────────────────────
function VoteCenter({ view, now }) {
  const v = view.cur.vote;
  return (
    <>
      <div className="pc" style={{ fontSize: 64, lineHeight: 1, textAlign: 'center', textShadow: '0 0 30px rgba(255,62,200,.6)' }}>THE CROWD IS PLOTTING</div>
      <div style={{ fontSize: 22, color: 'var(--ink-2)', textAlign: 'center', maxWidth: 640 }}>
        {view.king?.name} has {view.king?.streak} straight wins. Everyone else is voting in silence to tilt the next spin.
      </div>
      <TimerRing deadline={view.deadline} now={now} size={130} />
      <div style={{ display: 'flex', gap: 24 }}>
        {view.teams.map((t) => {
          const total = v.voterCount[t.id] || 0;
          const done = v.lockedCount[t.id] || 0;
          return (
            <div key={t.id} className="glass" style={{ width: 280, padding: '14px 18px', borderColor: t.color }}>
              <div className="pc" style={{ fontSize: 26 }}>{t.name.toUpperCase()}</div>
              <div style={{ height: 12, borderRadius: 6, background: 'rgba(255,255,255,.12)', margin: '10px 0 6px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${total ? (done / total) * 100 : 0}%`, background: t.color, transition: 'width .3s' }} />
              </div>
              <div style={{ fontSize: 17, color: 'var(--ink-2)' }}>{done} of {total} locked in</div>
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: 18, color: 'var(--ink-3)' }}>In the seat (no peeking): {view.cur.a?.name} and {view.cur.b?.name}</div>
    </>
  );
}

function SpinArena({ view }) {
  const [landed, setLanded] = useState(false);
  return <Arena view={view} spinLanded={landed}><SpinCenter view={view} onLanded={() => setLanded(true)} /></Arena>;
}

function SpinCenter({ view, onLanded }) {
  const c = view.cur;
  const v = c.vote;
  return (
    <>
      <div style={{ position: 'relative' }}>
        <div aria-hidden="true" style={{ position: 'absolute', left: -26, right: -26, top: 142, height: 76, borderRadius: 14, background: 'linear-gradient(90deg,rgba(61,225,255,0),rgba(61,225,255,.35) 18%,rgba(47,107,255,.4) 50%,rgba(255,62,200,.35) 82%,rgba(255,62,200,0))', filter: 'blur(10px)' }} />
        {c.spin && <Reels spin={c.spin} animate onDone={onLanded} hideGame w={260} />}
      </div>
      {v?.weights ? (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          {v.options.map((o, i) => (
            <div key={i} className="pill dark" style={{ fontSize: 18, borderColor: i === v.chosen ? 'var(--gold)' : undefined, color: i === v.chosen ? 'var(--gold)' : undefined }}>
              {o.decade} {o.topic} · {Math.round(v.weights[i] * 100)}%
            </div>
          ))}
        </div>
      ) : (
        c.isCrownGame && <SeatNames view={view} />
      )}
    </>
  );
}

function ReadyCenter({ view }) {
  const c = view.cur;
  const huddle = c.game === 'huddle';
  return (
    <>
      <div style={{ position: 'relative' }}>
        <div aria-hidden="true" style={{ position: 'absolute', left: -26, right: -26, top: 142, height: 76, borderRadius: 14, background: 'linear-gradient(90deg,rgba(61,225,255,0),rgba(61,225,255,.35) 18%,rgba(47,107,255,.4) 50%,rgba(255,62,200,.35) 82%,rgba(255,62,200,0))', filter: 'blur(10px)' }} />
        {c.spin && <Reels spin={c.spin} animate={false} hideGame w={260} />}
      </div>
      {huddle ? (
        <div className="pc" style={{ fontSize: 34 }}>BOTH TEAMS, HUDDLE UP!</div>
      ) : (
        <>
          {c.game === 'ovy' && <div className="label" style={{ fontSize: 15 }}>{c.ovyMode === 'oldest' ? 'Oldest' : 'Youngest'} on each team</div>}
          <SeatNames view={view} />
        </>
      )}
      <div className="pill gold breathe" style={{ fontSize: 20 }}>{huddle ? 'THE HUDDLE STARTS IN A MOMENT…' : 'QUESTION COMING UP…'}</div>
    </>
  );
}

function OvyCenter({ view }) {
  const c = view.cur;
  const [flip, setFlip] = useState(true);
  useEffect(() => { const t = setTimeout(() => setFlip(false), 1600); return () => clearTimeout(t); }, [c.id]);
  return (
    <>
      <div className="pc" style={{ fontSize: 58, lineHeight: 1 }}>OLD VS YOUNG</div>
      <div className={'reel ' + (flip ? 'blink' : 'pop')} style={{ width: 420, height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="pc" style={{ fontSize: 80, textShadow: '0 0 20px rgba(61,225,255,.9)' }}>{flip ? '? ? ?' : c.ovyMode === 'oldest' ? 'OLDEST' : 'YOUNGEST'}</div>
      </div>
      {!flip && (
        <div className="pop" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div style={{ fontSize: 22, color: 'var(--ink-2)' }}>Each team's {c.ovyMode} player is up, on a topic from the other generation:</div>
          <SeatNames view={view} />
          <div className="pill gold" style={{ fontSize: 20 }}>{c.decade} · {c.topic}</div>
          <div style={{ fontSize: 17, color: 'var(--ink-3)' }}>Points only. The crown doesn't change.</div>
        </div>
      )}
    </>
  );
}

function DeckCenter({ view, now }) {
  const c = view.cur;
  const picker = c.picker === c.a?.pid ? c.a : c.b;
  return (
    <>
      <div className="pc" style={{ fontSize: 64, lineHeight: 1 }}>FACE-OFF</div>
      <SeatNames view={view} />
      <div style={{ fontSize: 22, color: 'var(--ink-2)' }}>{picker?.name} is picking the picture deck…</div>
      <div style={{ display: 'flex', gap: 18 }}>
        {(c.deckChoices || []).map((d) => (
          <div key={d.id} className="glass" style={{ width: 190, padding: '18px 12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, borderColor: 'var(--cyan)' }}>
            <DeckIcon icon={d.icon} size={72} />
            <div className="pc" style={{ fontSize: 26, textAlign: 'center' }}>{d.name.toUpperCase()}</div>
          </div>
        ))}
      </div>
      <TimerRing deadline={view.deadline} now={now} size={96} />
    </>
  );
}

// ─── duel (Spin Trivia + Old vs Young) ───────────────────────────────────────
function Duel({ view, now }) {
  const c = view.cur;
  const q = c.q;
  const d = c.duel || {};
  const p = view.phase;
  const reveal = p === 'reveal';
  const statusPill = p === 'rescue'
    ? <div className="pill huddle">HUDDLE · TEAM RESCUE</div>
    : reveal ? <div className="pill dark">THE ANSWER</div>
      : <div className="pill quiet"><span className="dot" style={{ background: '#fff' }} />QUIET · NO HELP</div>;
  const wrongIdx = [d.firstWrong?.idx, d.stealMiss?.idx].filter((x) => x !== undefined && x >= 0);
  const rescuePicks = reveal && d.rescue ? d.rescue : null;
  return (
    <div style={{ position: 'absolute', inset: 0, padding: '22px 32px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Header view={view} middle={
        <div style={{ display: 'flex', gap: 10 }}>
          <Chip strong>{c.label.toUpperCase()}</Chip><Chip>{q.decade}</Chip><Chip>{q.topic.toUpperCase()}</Chip>
        </div>
      } right={statusPill} />

      <div className="hx" style={{ position: 'relative', background: 'var(--cyan)', padding: 2, flex: 'none' }}>
        <div className="hx" style={{ background: 'linear-gradient(180deg,#14206A,#0A1240)', minHeight: 178, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '18px 80px' }}>
          <div style={{ fontSize: q.text.length > 90 ? 38 : 46, fontWeight: 600, lineHeight: 1.2, textAlign: 'center' }}>{q.text}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: '16px 22px', flex: 'none' }}>
        {q.options.map((opt, i) => {
          const out = (d.eliminated || []).includes(i);
          const isRight = reveal && i === q.correct;
          const isWrong = wrongIdx.includes(i);
          const border = isRight ? 'var(--green)' : isWrong ? 'var(--red)' : '#5D79D9';
          return (
            <div key={i} className="hx" style={{ background: border, padding: isRight ? 3 : 2, opacity: out && !isRight ? 0.45 : 1, boxShadow: isRight ? '0 0 30px rgba(46,229,157,.6)' : 'none' }}>
              <div className="hx" style={{ background: isRight ? '#0B4A3A' : '#0C1650', height: 80, display: 'flex', alignItems: 'center', gap: 16, padding: '0 46px' }}>
                <span className="pc" style={{ fontSize: 34, color: isRight ? 'var(--green)' : 'var(--cyan)' }}>{'ABCD'[i]}</span>
                <span style={{ fontSize: opt.length > 28 ? 26 : 32, fontWeight: 600, textDecoration: out && !isRight ? 'line-through' : 'none', flex: 1, minWidth: 0 }}>{opt}</span>
                {rescuePicks && ['A', 'B'].filter((tid) => rescuePicks[tid]?.idx === i).map((tid) => {
                  const t = view.teams.find((x) => x.id === tid);
                  return <span key={tid} className="pill" style={{ padding: '4px 12px', fontSize: 14, background: t.color, color: '#050820' }}>{t.name}</span>;
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 24 }}>
        {reveal ? <ResultBanner view={view} fact={q.fact} /> : (
          <>
            <Podium view={view} who={c.a} side="a" now={now} />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, paddingBottom: 6 }}>
              {p === 'read' ? <div className="pc blink" style={{ fontSize: 34, height: 136, display: 'flex', alignItems: 'center' }}>GET READY</div> : <TimerRing deadline={view.deadline} now={now} size={136} />}
              {c.isCrownGame && view.bounty > 0 && <div className="label">BOUNTY <span style={{ color: 'var(--gold)' }}>{fmt(view.bounty)}</span></div>}
              {!c.isCrownGame && <div className="label">POINTS ONLY</div>}
            </div>
            <Podium view={view} who={c.b} side="b" now={now} />
          </>
        )}
      </div>
    </div>
  );
}

function Podium({ view, who, side }) {
  if (!who) return <div style={{ width: 440 }} />;
  const c = view.cur;
  const d = c.duel || {};
  const p = view.phase;
  const team = view.teams.find((t) => t.id === who.team);
  const tint = teamTint(team.color);
  const isKing = c.kingAtStart && c.kingAtStart.pid === who.pid;
  const role = c.game === 'ovy' ? (c.ovyMode === 'oldest' ? 'OLDEST' : 'YOUNGEST') : isKing ? 'THE KING' : c.kingAtStart ? 'CHALLENGER' : 'EMPTY THRONE';
  let status = '';
  let sub = '';
  let lit = false;
  if (p === 'buzz') { status = 'BUZZERS LIVE'; lit = false; }
  if (p === 'answer' || p === 'steal') {
    if (d.answerer === who.pid) { status = p === 'steal' ? 'STEAL!' : 'BUZZED'; lit = true; sub = p === 'answer' && d.buzzRt ? `${(d.buzzRt / 1000).toFixed(2)}s · say it out loud!` : 'say it out loud!'; }
    else if (d.firstWrong?.pid === who.pid) { status = d.firstWrong.timeout ? 'OUT OF TIME' : 'MISSED'; sub = p === 'steal' ? 'steal chance for the other side' : ''; }
    else { status = 'WAITING'; sub = 'steal if they miss'; }
  }
  if (p === 'rescue') {
    status = d.rescueLocked?.[who.team] ? 'TEAM LOCKED IN' : 'TEAM TALKING…';
    sub = d.noBuzz ? 'nobody buzzed' : 'both missed';
  }
  const align = side === 'b' ? 'flex-end' : 'flex-start';
  const dir = side === 'b' ? 'row-reverse' : 'row';
  return (
    <div style={{ width: 450, display: 'flex', flexDirection: 'column' }}>
      <div style={{ height: 16, borderRadius: '10px 10px 0 0', background: lit ? team.color : `${team.color}55`, boxShadow: lit ? `0 0 30px ${team.color}, 0 0 70px ${team.color}99` : 'none' }} />
      <div style={{ background: 'linear-gradient(180deg,#1A1858,#0A1240)', border: `2px solid ${team.color}`, borderTop: 0, borderRadius: '0 0 16px 16px', padding: '12px 24px 14px', display: 'flex', flexDirection: 'column', gap: 4, alignItems: align }}>
        <div className="label" style={{ color: tint, fontSize: 15, letterSpacing: '.14em', whiteSpace: 'nowrap' }}>{team.name} · {role}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexDirection: dir }}>
          {isKing && <Crown size={38} />}
          <span className="pc" style={{ fontSize: who.name.length > 14 ? 44 : 56, lineHeight: 1, whiteSpace: 'nowrap' }}>{who.name.toUpperCase()}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, minHeight: 34, flexDirection: dir }}>
          {status && <span className={'pc' + (p === 'buzz' ? ' blink' : '')} style={{ fontSize: 32, lineHeight: 1, color: lit ? tint : 'var(--ink-2)' }}>{status}</span>}
          {sub && <span style={{ fontSize: 18, fontWeight: 600, color: 'var(--ink-2)' }}>{sub}</span>}
        </div>
      </div>
    </div>
  );
}

function PointsLines({ view, lines }) {
  if (!lines?.length) return null;
  return (
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
      {lines.map((l, i) => {
        const t = view.teams.find((x) => x.id === l.team);
        return (
          <div key={i} className="pill" style={{ background: `${t.color}26`, border: `1.5px solid ${t.color}`, fontSize: 18, letterSpacing: '.05em', padding: '8px 16px' }}>
            <b style={{ color: l.pts < 0 ? 'var(--red)' : '#fff' }}>{l.pts > 0 ? '+' : ''}{l.pts}</b> {t.name} · {l.label}
          </div>
        );
      })}
    </div>
  );
}

function ResultBanner({ view, fact }) {
  const r = view.result;
  if (!r) return null;
  const crownGlow = r.crown === 'new' || r.crown === 'take' || r.crown === 'legend';
  return (
    <div className="glass pop" style={{ flex: 1, alignSelf: 'stretch', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '10px 24px', borderColor: crownGlow ? 'var(--gold)' : undefined, boxShadow: crownGlow ? '0 0 40px rgba(255,201,74,.4)' : undefined }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        {r.crown && r.crown !== 'none' && <Crown size={40} />}
        <div className="pc" style={{ fontSize: 46, lineHeight: 1, textAlign: 'center' }}>{r.headline.toUpperCase()}</div>
      </div>
      {r.sub && <div style={{ fontSize: 20, color: 'var(--ink-2)', textAlign: 'center' }}>{r.sub}</div>}
      <PointsLines view={view} lines={r.lines} />
      {fact && <div style={{ fontSize: 16, color: 'var(--ink-3)', textAlign: 'center' }}>Fun fact: {fact}</div>}
    </div>
  );
}

function ResultCard({ view }) {
  const r = view.result;
  if (!r) return null;
  return (
    <div className="glass pop" style={{ width: '100%', maxWidth: 680, padding: '28px 26px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, borderColor: r.crown ? 'var(--gold)' : undefined }}>
      {r.kind === 'faceoff' && <div className="label">FACE-OFF RESULT</div>}
      {r.crown && <Crown size={56} />}
      <div className="pc" style={{ fontSize: 54, lineHeight: 1, textAlign: 'center' }}>{r.headline.toUpperCase()}</div>
      <div style={{ fontSize: 20, color: 'var(--ink-2)', textAlign: 'center' }}>{r.sub}</div>
      <PointsLines view={view} lines={r.lines} />
    </div>
  );
}

// ─── Face-Off ────────────────────────────────────────────────────────────────
function FaceOff({ view, now }) {
  const c = view.cur;
  const f = c.fo;
  if (!f) return null;
  const ready = view.phase === 'foReady';
  const remaining = (pid) => {
    const base = f.clocks[pid] || 0;
    if (!f.running || pid !== f.active) return base;
    return Math.max(0, base - (now - view.serverNow) * (f.speed || 1));
  };
  const side = (who) => {
    const team = view.teams.find((t) => t.id === who.team);
    const active = !ready && f.active === who.pid;
    const rem = remaining(who.pid);
    return (
      <div className="glass" style={{ width: 300, padding: '18px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, borderColor: team.color, opacity: active || ready ? 1 : 0.55, boxShadow: active ? `0 0 40px ${team.color}` : 'none', transition: 'opacity .2s, box-shadow .2s' }}>
        <div className="label" style={{ color: teamTint(team.color) }}>{team.name}</div>
        <div className="pc" style={{ fontSize: who.name.length > 12 ? 34 : 44, lineHeight: 1, textAlign: 'center' }}>{who.name.toUpperCase()}</div>
        <div className="pc" style={{ fontSize: 92, lineHeight: 1, color: rem < 10000 && active ? '#FF8FE0' : '#fff' }}>{(rem / 1000).toFixed(1)}</div>
        <div style={{ fontSize: 18, color: 'var(--ink-2)' }}>{f.counts[who.pid] || 0} named</div>
      </div>
    );
  };
  const activeName = f.active === c.a.pid ? c.a.name : c.b.name;
  return (
    <div style={{ position: 'absolute', inset: 0, padding: '22px 32px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Header view={view} middle={<div style={{ display: 'flex', gap: 10 }}><Chip strong>FACE-OFF</Chip><Chip>{f.deckName.toUpperCase()}</Chip>{!ready && <Chip>{f.num} OF {f.total}</Chip>}</div>}
        right={<div className="pill quiet"><span className="dot" style={{ background: '#fff' }} />SAY IT OUT LOUD</div>} />
      <div style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
        {side(c.a)}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
          {ready ? (
            <>
              <div className="pc blink" style={{ fontSize: 72 }}>GET READY</div>
              <div style={{ fontSize: 24, color: 'var(--ink-2)' }}>{activeName} goes first</div>
            </>
          ) : (
            <>
              <FoPicture fo={f} size={f.img ? 360 : 300} textWidth={560} />
              {f.nextImg && <img src={f.nextImg} alt="" style={{ display: 'none' }} />}
              {f.passing ? (
                <div className="pc" style={{ fontSize: 40, color: 'var(--gold)' }}>PASS · IT WAS {String(f.name || '').toUpperCase()}</div>
              ) : (
                <div className="pc" style={{ fontSize: 36 }}>{activeName.toUpperCase()}, NAME IT!</div>
              )}
            </>
          )}
        </div>
        {side(c.b)}
      </div>
      <LowerThird tab="FACE-OFF" main="NAME IT, THE CLOCK SWITCHES · HIT ZERO AND YOU LOSE" right={<KingTag view={view} />} />
    </div>
  );
}

// ─── Team Huddle ─────────────────────────────────────────────────────────────
function HuddleCenter({ view, now }) {
  const h = view.cur.huddle;
  const review = view.phase === 'huddleReview';
  return (
    <>
      <div className={'pill ' + (review ? 'dark' : 'huddle')}>{review ? 'PENS DOWN · CHECKING ANSWERS' : 'HUDDLE · TALK IT OVER'}</div>
      <div className="hx" style={{ background: 'var(--cyan)', padding: 2, width: '100%' }}>
        <div className="hx" style={{ background: 'linear-gradient(180deg,#14206A,#0A1240)', minHeight: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px 60px' }}>
          <div className="pc" style={{ fontSize: 40, lineHeight: 1.1, textAlign: 'center' }}>{h.prompt.toUpperCase()}</div>
        </div>
      </div>
      {!review && <TimerRing deadline={view.deadline} now={now} size={140} />}
      <div style={{ display: 'flex', gap: 24 }}>
        {view.teams.map((t) => (
          <div key={t.id} className="glass" style={{ width: 230, padding: '12px 16px', textAlign: 'center', borderColor: t.color }}>
            <div className="pc" style={{ fontSize: 24 }}>{t.name.toUpperCase()}</div>
            <div className="pc" style={{ fontSize: 58, lineHeight: 1 }}>{h.counts[t.id]}</div>
            <div style={{ fontSize: 15, color: 'var(--ink-2)' }}>answers in</div>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 17, color: 'var(--ink-3)' }}>{h.total} possible answers · 25 points each</div>
    </>
  );
}

function HuddleReveal({ view }) {
  const r = view.result;
  const h = view.cur.huddle;
  const board = r?.board || [];
  const cols = board.length > 40 ? 5 : board.length > 20 ? 4 : board.length > 8 ? 3 : 2;
  const rows = Math.max(1, Math.ceil(board.length / cols));
  const rowH = Math.max(44, Math.min(88, Math.floor((500 - (rows - 1) * 8) / rows)));
  const font = rowH >= 72 ? 24 : rowH >= 56 ? 20 : 17;
  const [A, B] = view.teams;
  return (
    <div style={{ position: 'absolute', inset: 0, padding: '22px 32px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Header view={view} middle={<div className="pc" style={{ fontSize: 28, maxWidth: 760, textAlign: 'center', lineHeight: 1.05 }}>{h.prompt.toUpperCase()}</div>} right={<div className="pill huddle">THE ANSWERS</div>} />
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))`, gridAutoRows: `${rowH}px`, alignContent: 'center', gap: 8 }}>
        {board.map((b, i) => {
          const got = b.A || b.B;
          const shadow = [b.A ? `inset 10px 0 0 ${A.color}` : null, b.B ? `inset -10px 0 0 ${B.color}` : null].filter(Boolean).join(', ') || 'none';
          return (
            <div key={i} className="pop" style={{ animationDelay: `${i * 45}ms`, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 20px', borderRadius: 10, background: got ? 'rgba(28,44,146,.95)' : 'rgba(10,18,60,.5)', border: `1.5px solid ${b.A && b.B ? 'var(--gold)' : got ? 'rgba(140,170,255,.6)' : 'rgba(140,170,255,.2)'}`, boxShadow: shadow, minHeight: 0 }}>
              <span style={{ fontSize: font, fontWeight: 700, lineHeight: 1.12, color: got ? '#fff' : 'var(--ink-3)', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{b.text}</span>
            </div>
          );
        })}
      </div>
      {r && (
        <div className="glass" style={{ flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '12px 22px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div className="pc" style={{ fontSize: 34, lineHeight: 1 }}>{r.headline.toUpperCase()}</div>
            <div style={{ display: 'flex', gap: 14, fontSize: 15, color: 'var(--ink-2)' }}>
              <span><span style={{ display: 'inline-block', width: 12, height: 12, background: A.color, borderRadius: 3, marginRight: 6 }} />{A.name} got it</span>
              <span><span style={{ display: 'inline-block', width: 12, height: 12, background: B.color, borderRadius: 3, marginRight: 6 }} />{B.name} got it</span>
              <span><span style={{ display: 'inline-block', width: 12, height: 12, border: '2px solid var(--gold)', borderRadius: 3, marginRight: 6 }} />both</span>
            </div>
          </div>
          <PointsLines view={view} lines={r.lines} />
          {(r.extras.A.length + r.extras.B.length) > 0 && <div style={{ fontSize: 15, color: 'var(--ink-3)', maxWidth: 240 }}>Host also counted: {[...r.extras.A, ...r.extras.B].join(', ')}</div>}
        </div>
      )}
    </div>
  );
}

// ─── standings & finale ──────────────────────────────────────────────────────
function Standings({ view }) {

  return (
    <>
      <div className="pc" style={{ fontSize: 60, lineHeight: 1 }}>END OF ROUND {view.round}</div>
      <div style={{ display: 'flex', gap: 30 }}>
        {[...view.teams].sort((a, b) => b.score - a.score).map((t, i) => (
          <div key={t.id} className="glass pop" style={{ width: 250, padding: '18px 20px', textAlign: 'center', borderColor: t.color, boxShadow: i === 0 ? `0 0 40px ${t.color}80` : 'none' }}>
            <div className="label" style={{ color: teamTint(t.color) }}>{i === 0 ? 'Leading' : 'Chasing'}</div>
            <div className="pc" style={{ fontSize: 34 }}>{t.name.toUpperCase()}</div>
            <div className="pc" style={{ fontSize: 76, lineHeight: 1 }}>{fmt(t.score)}</div>
          </div>
        ))}
      </div>
      {view.legends.length > 0 && <div style={{ fontSize: 20, color: 'var(--gold)' }}>Legends so far: {view.legends.map((l) => l.name).join(', ')}</div>}
      {view.nextRoundName && <div className="pill gold" style={{ fontSize: 20 }}>NEXT · {roundTitle(view.round + 1, view)} · {view.nextRoundName.toUpperCase()}</div>}
    </>
  );
}

const CONFETTI = Array.from({ length: 70 }, (_, i) => ({
  left: (i * 37) % 100, delay: (i * 0.37) % 6, dur: 5 + ((i * 7) % 5), size: 8 + (i % 4) * 3, spin: (i * 53) % 360,
  color: ['#FF3EC8', '#3DE1FF', '#FFC94A', '#2F6BFF', '#2EE59D', '#FFFFFF'][i % 6],
}));

function Confetti() {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {CONFETTI.map((c, i) => (
        <span key={i} className="confetti" style={{ left: `${c.left}%`, width: c.size, height: c.size * 0.45, background: c.color, animationDelay: `${c.delay}s`, animationDuration: `${c.dur}s`, transform: `rotate(${c.spin}deg)` }} />
      ))}
    </div>
  );
}

function Finale({ view }) {
  const [a, b] = view.teams;
  const tie = a.score === b.score;
  const winner = a.score >= b.score ? a : b;
  return (
    <div style={{ position: 'absolute', inset: 0, padding: '22px 32px 28px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
      <Confetti />
      <Header view={view} middle={<div className="pill gold">FINAL SCORE</div>} />
      <div className="pc pop" style={{ position: 'relative', fontSize: 104, lineHeight: 1, textShadow: `0 0 40px ${tie ? '#fff' : winner.color}` }}>{tie ? "IT'S A TIE!" : `${winner.name.toUpperCase()} WIN!`}</div>
      <div style={{ position: 'relative', display: 'flex', gap: 30 }}>
        {view.teams.map((t) => (
          <div key={t.id} className="glass" style={{ width: 300, padding: '14px 20px', textAlign: 'center', borderColor: t.color, boxShadow: t.id === winner.id && !tie ? `0 0 40px ${t.color}` : 'none' }}>
            <div className="pc" style={{ fontSize: 32 }}>{t.name.toUpperCase()}</div>
            <div className="pc" style={{ fontSize: 84, lineHeight: 1 }}>{fmt(t.score)}</div>
          </div>
        ))}
      </div>
      <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: `repeat(${Math.max(1, (view.awards || []).length)}, minmax(0, 270px))`, gap: 16, justifyContent: 'center', width: '100%' }}>
        {(view.awards || []).map((aw, i) => {
          const t = view.teams.find((x) => x.id === aw.team);
          return (
            <div key={aw.label} className="glass pop" style={{ animationDelay: `${300 + i * 150}ms`, padding: '16px 14px', textAlign: 'center', borderColor: t?.color }}>
              <div className="label" style={{ fontSize: 14 }}>{aw.label}</div>
              <div className="pc" style={{ fontSize: 40, lineHeight: 1.1 }}>{aw.name.toUpperCase()}</div>
              <div style={{ fontSize: 19, color: 'var(--ink-2)' }}>{aw.value}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, marginTop: 'auto' }}>
        {view.legends.length > 0 && <div className="pc" style={{ fontSize: 30, color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: 10 }}><Crown size={32} /> LEGENDS: {view.legends.map((l) => l.name.toUpperCase()).join(', ')}</div>}
        {view.king && <div style={{ fontSize: 22, color: 'var(--ink-2)' }}>Last King standing: {view.king.name} ({view.king.streak} in a row)</div>}
      </div>
    </div>
  );
}
