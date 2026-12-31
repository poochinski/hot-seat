import { useEffect, useRef, useState } from 'react';
import { useGame, useTicker, send } from '../socket';
import { Crown, fmt, teamTint, FoPicture, DeckIcon } from '../components/ui';

// Keep the phone screen awake so the connection doesn't drop (iOS 16.4+, Android Chrome).
function useWakeLock(on) {
  useEffect(() => {
    if (!on || !('wakeLock' in navigator)) return undefined;
    let lock = null;
    const req = () => navigator.wakeLock.request('screen').then((l) => { lock = l; }).catch(() => {});
    req();
    const onVis = () => { if (document.visibilityState === 'visible') req(); };
    document.addEventListener('visibilitychange', onVis);
    return () => { document.removeEventListener('visibilitychange', onVis); if (lock) lock.release().catch(() => {}); };
  }, [on]);
}

export default function Player() {
  const { view, connected } = useGame('player');
  const now = useTicker(250);
  const me = view?.me;
  useWakeLock(!!me?.joined);

  if (!view) return <Shell><Big>Connecting…</Big></Shell>;
  if (!me?.joined) return <Join view={view} />;
  const team = view.teams.find((t) => t.id === me.team);
  const other = view.teams.find((t) => t.id !== me.team);
  return (
    <Shell>
      <div className="row" style={{ justifyContent: 'space-between', gap: 8 }}>
        <div className="row" style={{ gap: 8 }}>
          <span className="dot" style={{ background: team.color, width: 14, height: 14 }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 18 }}>{me.name}</div>
            <div className="tiny" style={{ color: teamTint(team.color) }}>Team {team.name}</div>
          </div>
        </div>
        <div className="pc" style={{ fontSize: 22, textAlign: 'right' }}>
          <span style={{ color: team.color }}>{fmt(team.score)}</span>
          <span style={{ color: 'var(--ink-3)', fontSize: 16 }}> vs </span>
          <span style={{ color: other.color }}>{fmt(other.score)}</span>
        </div>
      </div>
      {!connected && <div className="pill quiet" style={{ alignSelf: 'center', fontSize: 13 }}>Reconnecting…</div>}
      <Body view={view} me={me} team={team} now={now} />
    </Shell>
  );
}

function Shell({ children }) {
  return <div className="phone pt-bg">{children}</div>;
}

function Big({ children, sub, color }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, textAlign: 'center', padding: '0 8px' }}>
      <div className="pc" style={{ fontSize: 40, lineHeight: 1.05, color: color || '#fff' }}>{children}</div>
      {sub && <div style={{ fontSize: 18, color: 'var(--ink-2)', lineHeight: 1.35 }}>{sub}</div>}
    </div>
  );
}

function Countdown({ view, now }) {
  if (!view.deadline) return null;
  const s = Math.max(0, Math.ceil((view.deadline - now) / 1000));
  return <div className="pc" style={{ fontSize: 28, textAlign: 'center', color: s <= 3 ? '#FF8FE0' : 'var(--ink-2)' }}>{s}s</div>;
}

// ─── join ────────────────────────────────────────────────────────────────────
function Join({ view }) {
  const [name, setName] = useState(() => localStorage.getItem('hotseat-name') || '');
  const [year, setYear] = useState(() => localStorage.getItem('hotseat-year') || '');
  const join = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try { localStorage.setItem('hotseat-name', name.trim()); localStorage.setItem('hotseat-year', year); } catch { /* ignore */ }
    send('player:join', { name: name.trim(), birthYear: year ? Number(year) : null });
  };
  return (
    <Shell>
      <div style={{ marginTop: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
        <div className="pc" style={{ fontSize: 56, lineHeight: 1 }}>HOT SEAT</div>
        <div className="bar-underline" style={{ width: 200 }} />
      </div>
      <form onSubmit={join} style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 20 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="label">Your name</span>
          <input className="field" value={name} maxLength={20} onChange={(e) => setName(e.target.value)} placeholder="Grandpa John" autoComplete="nickname" />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="label">Year you were born</span>
          <input className="field" value={year} inputMode="numeric" pattern="[0-9]*" maxLength={4} onChange={(e) => setYear(e.target.value.replace(/\D/g, ''))} placeholder="1975" />
          <span className="tiny">Used for Old vs Young and for mixing ages across teams. Optional.</span>
        </label>
        <button className="btn primary big" type="submit" disabled={!name.trim()}>JOIN THE GAME</button>
      </form>
      <div className="tiny" style={{ textAlign: 'center', marginTop: 'auto' }}>
        {view.phase === 'lobby' ? 'The game hasn\'t started yet.' : 'A game is in progress. You\'ll join the smaller team.'}
      </div>
    </Shell>
  );
}

// ─── main body ───────────────────────────────────────────────────────────────
function Body({ view, me, team, now }) {
  const p = view.phase;
  const c = view.cur;

  if (p === 'lobby') {
    return (
      <>
        <Big sub="Watch the TV. The host will start the game soon.">YOU'RE ON {team.name.toUpperCase()}!</Big>
        <div className="card">
          <div className="label" style={{ color: teamTint(team.color) }}>Your team</div>
          <div style={{ fontSize: 18, lineHeight: 1.5, marginTop: 6 }}>{team.members.map((m) => m.name).join(', ')}</div>
        </div>
        <div className="tiny" style={{ textAlign: 'center' }}>Keep this page open. If your phone locks, just open it again.</div>
      </>
    );
  }
  if (p === 'finale') {
    const [a, b] = view.teams;
    const won = (a.score === b.score) ? null : (a.score > b.score ? a.id : b.id) === me.team;
    return <Big sub="Thanks for playing! Check the TV for the awards." color={won ? team.color : undefined}>{won === null ? "IT'S A TIE!" : won ? 'YOUR TEAM WINS!' : 'GOOD GAME!'}</Big>;
  }
  if (p === 'roundIntro') {
    return (
      <>
        <Big sub="Watch the TV. The host starts the round in a moment.">ROUND {view.round}: {(view.roundName || '').toUpperCase()}</Big>
        <div className="card">
          {view.roundRules.map((r, i) => <div key={i} style={{ fontSize: 16, lineHeight: 1.45 }}>{i + 1}. {r}</div>)}
        </div>
      </>
    );
  }
  if (p === 'standings') return <Big sub={view.nextRoundName ? `Next up: ${view.nextRoundName}` : 'Scores are on the TV.'}>END OF ROUND {view.round}</Big>;
  if (!c) return <Big>Watch the TV</Big>;

  const result = ['reveal', 'result', 'huddleReveal'].includes(p);
  if (result && view.result) return <ResultView view={view} me={me} />;

  if (c.game === 'huddle') return <Huddle view={view} me={me} team={team} now={now} />;
  if (p === 'vote') return me.inSeat ? <Big sub="The crowd is voting on your next question. No peeking!">THE CROWD IS PLOTTING…</Big> : <Vote view={view} me={me} now={now} />;
  if (p === 'rescue') return <Rescue view={view} me={me} team={team} now={now} />;
  if (me.inSeat) return <InSeat view={view} me={me} now={now} />;
  return <Bench view={view} me={me} team={team} />;
}

function seatLabel(view, me) {
  const c = view.cur;
  if (c.game === 'ovy') return `You're the ${c.ovyMode} on your team!`;
  if (me.seatRole === 'king') return 'You are the King. Defend the crown!';
  if (c.kingAtStart) return `You're challenging ${c.kingAtStart.name} for the crown!`;
  return 'The throne is empty. Win it!';
}

function InSeat({ view, me, now }) {
  const c = view.cur;
  const p = view.phase;
  const opp = c.a?.pid === me.pid ? c.b : c.a;

  if (p === 'spin' || p === 'ovy') return <Big sub={`Against ${opp?.name}. Watch the TV.`}>YOU'RE IN THE HOT SEAT</Big>;
  if (p === 'ready') return <Big sub={`Against ${opp?.name}. The question is coming up. Get ready to buzz!`}>YOU'RE UP!</Big>;
  if (p === 'deck') {
    if (!me.isPicker) return <Big sub={`${opp?.name} is picking the picture deck.`}>FACE-OFF!</Big>;
    return (
      <>
        <Big sub="Pick a deck. You'll go first.">PICK YOUR DECK</Big>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {c.deckChoices.map((d) => <button key={d.id} className="btn big" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }} onClick={() => send('player:deck', { deckId: d.id })}><DeckIcon icon={d.icon} size={40} /> {d.name}</button>)}
        </div>
        <Countdown view={view} now={now} />
      </>
    );
  }
  if (p === 'foReady' || p === 'faceoff') return <FaceOffPhone view={view} me={me} now={now} opp={opp} />;
  if (p === 'read') return <><Big sub={seatLabel(view, me)}>GET READY…</Big><button className="buzzer" disabled>WAIT</button><div style={{ height: 20 }} /></>;
  if (p === 'buzz') return <Buzzer view={view} me={me} />;
  if (p === 'answer' || p === 'steal') {
    if (me.mustAnswer) return <SayIt view={view} now={now} title={p === 'steal' ? 'STEAL IT!' : 'YOU BUZZED FIRST!'} />;
    const who = c.duel.answerer === opp?.pid ? opp.name : 'They';
    return <Big sub={p === 'answer' ? 'If they miss, you get a steal.' : 'Fingers crossed…'}>{who.toUpperCase()} IS ANSWERING</Big>;
  }
  return <Big>Watch the TV</Big>;
}

function Buzzer({ view, me }) {
  const t0 = useRef({ arm: null, t: 0 });
  const [tapped, setTapped] = useState(false);
  if (me.armId && t0.current.arm !== me.armId) {
    t0.current = { arm: me.armId, t: performance.now() };
    if (navigator.vibrate) navigator.vibrate(60);
  }
  const buzz = (e) => {
    e.preventDefault();
    if (!me.canBuzz || tapped) return;
    setTapped(true);
    send('player:buzz', { armId: me.armId, rt: Math.round(performance.now() - t0.current.t) });
  };
  if (!me.canBuzz || tapped || me.buzzed) return <Big sub="Waiting for the other player…">BUZZED!</Big>;
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
      <div className="pc" style={{ fontSize: 28 }}>{view.cur.duel ? 'BUZZ IF YOU KNOW IT!' : ''}</div>
      <button className="buzzer pulse" onPointerDown={buzz} onClick={(e) => e.preventDefault()}>BUZZ</button>
    </div>
  );
}

// After a buzz the answer is spoken; the host taps it. The phone shows the options for reference only.
function SayIt({ view, now, title }) {
  const c = view.cur;
  const out = c.duel?.eliminated || [];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1, justifyContent: 'center' }}>
      <div className="pc" style={{ fontSize: 34, textAlign: 'center', color: 'var(--magenta)' }}>{title}</div>
      <div className="pc" style={{ fontSize: 46, textAlign: 'center', lineHeight: 1 }}>SAY YOUR ANSWER OUT LOUD</div>
      <div style={{ fontSize: 16, textAlign: 'center', color: 'var(--ink-2)' }}>The host locks it in.</div>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {c.q?.options.map((o, i) => (
          <div key={i} style={{ fontSize: 18, opacity: out.includes(i) ? 0.35 : 1, textDecoration: out.includes(i) ? 'line-through' : 'none' }}>
            <b style={{ color: 'var(--cyan)' }}>{'ABCD'[i]}.</b> {o}
          </div>
        ))}
      </div>
      <Countdown view={view} now={now} />
    </div>
  );
}

function Answer({ view, now, title, eliminatedExtra = [] }) {
  const c = view.cur;
  const out = [...(c.duel?.eliminated || []), ...eliminatedExtra];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1, justifyContent: 'center' }}>
      <div className="pc" style={{ fontSize: 34, textAlign: 'center' }}>{title}</div>
      <div style={{ fontSize: 17, textAlign: 'center', color: 'var(--ink-2)' }}>{c.q?.text}</div>
      {c.q?.options.map((o, i) => (
        <button key={i} className="btn opt" disabled={out.includes(i)} onClick={() => send('player:answer', { idx: i })}>
          <span className="letter">{'ABCD'[i]}</span><span style={{ textDecoration: out.includes(i) ? 'line-through' : 'none' }}>{o}</span>
        </button>
      ))}
      <Countdown view={view} now={now} />
    </div>
  );
}

function Rescue({ view, me, team, now }) {
  const c = view.cur;
  const locked = me.teamRescue;
  if (locked) {
    const by = team.members.find((m) => m.pid === locked.by)?.name || 'Your team';
    return <Big sub={`${by} locked in ${'ABCD'[locked.idx]}: ${c.q.options[locked.idx]}`} color={team.color}>TEAM ANSWER LOCKED</Big>;
  }
  return (
    <>
      <div className="pill huddle" style={{ alignSelf: 'center' }}>TALK TO YOUR TEAM!</div>
      <Answer view={view} now={now} title="TEAM RESCUE" />
      <div className="tiny" style={{ textAlign: 'center' }}>One answer per team. The first tap locks it in for everyone. +50 if it's right.</div>
    </>
  );
}

function Vote({ view, me, now }) {
  const v = view.cur.vote;
  const [alloc, setAlloc] = useState(me.myAlloc || {});
  const used = Object.values(alloc).reduce((s, x) => s + x, 0);
  const change = (i, d) => {
    const next = { ...alloc };
    const cur = next[i] || 0;
    if (d > 0 && used >= 2) return;
    next[i] = Math.max(0, Math.min(2, cur + d));
    if (!next[i]) delete next[i];
    setAlloc(next);
    send('player:vote', { alloc: next });
  };
  if (me.voteLocked) return <Big sub="Shh… don't tell anyone what you picked.">VOTE LOCKED</Big>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
      <div className="pc" style={{ fontSize: 30, textAlign: 'center' }}>SILENT VOTE</div>
      <div style={{ fontSize: 16, textAlign: 'center', color: 'var(--ink-2)' }}>
        {view.king?.name} has {view.king?.streak} straight wins. Put your 2 chips on what comes up next. No talking!
      </div>
      {v.options.map((o, i) => (
        <div key={i} className="card row" style={{ justifyContent: 'space-between', padding: 10 }}>
          <div className="pc" style={{ fontSize: 24 }}>{o.decade} {o.topic.toUpperCase()}</div>
          <div className="row" style={{ gap: 8 }}>
            <button className="btn small" aria-label={`Remove a chip from ${o.decade} ${o.topic}`} onClick={() => change(i, -1)} disabled={!alloc[i]}>−</button>
            <span style={{ display: 'inline-flex', gap: 4, minWidth: 44, justifyContent: 'center' }}>
              {[0, 1].map((k) => <span key={k} className="chip-dot" style={{ background: (alloc[i] || 0) > k ? 'var(--gold)' : 'rgba(255,255,255,.15)' }} />)}
            </span>
            <button className="btn small" aria-label={`Add a chip to ${o.decade} ${o.topic}`} onClick={() => change(i, 1)} disabled={used >= 2}>+</button>
          </div>
        </div>
      ))}
      <button className="btn primary big" disabled={!used} onClick={() => send('player:voteLock')}>LOCK MY VOTE ({used}/2 chips)</button>
      <Countdown view={view} now={now} />
    </div>
  );
}

function FaceOffPhone({ view, me, now, opp }) {
  const f = view.cur.fo;
  if (!f) return null;
  const rem = (pid) => {
    const base = f.clocks[pid] || 0;
    if (!f.running || pid !== f.active) return base;
    return Math.max(0, base - (now - view.serverNow) * (f.speed || 1));
  };
  if (view.phase === 'foReady') return <Big sub={`${f.deckName}. ${me.foActive ? 'You go first.' : `${opp?.name} goes first.`}`}>GET READY…</Big>;
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, textAlign: 'center' }}>
      <div className="pc" style={{ fontSize: 40, color: me.foActive ? 'var(--magenta)' : 'var(--ink-3)' }}>{me.foActive ? 'YOUR TURN! SAY IT OUT LOUD' : `${opp?.name.toUpperCase()}'S TURN`}</div>
      <FoPicture fo={f} size={180} textWidth={Math.min(340, window.innerWidth - 40)} />
      <div className="pc" style={{ fontSize: 64 }}>{(rem(me.pid) / 1000).toFixed(1)}s</div>
      <div className="tiny">The host taps correct when you name it. Then the clock switches.</div>
    </div>
  );
}

function Huddle({ view, me, team, now }) {
  const [text, setText] = useState('');
  const p = view.phase;
  const list = me.huddleList || [];
  const add = (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    send('player:huddleAdd', { text: t });
    setText('');
  };
  if (p === 'spin' || p === 'ready') return <Big sub="Your whole team works together on this one. Get close to your teammates!">TEAM HUDDLE!</Big>;
  const review = p === 'huddleReview';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
      {!review && <div className="pill huddle" style={{ alignSelf: 'center' }}>TALK IT OVER!</div>}
      <div className="pc" style={{ fontSize: 26, textAlign: 'center', lineHeight: 1.1 }}>{view.cur.huddle.prompt}</div>
      {review ? <div className="muted" style={{ textAlign: 'center' }}>Pens down! The host is checking answers.</div> : (
        <form onSubmit={add} className="row" style={{ flexWrap: 'nowrap' }}>
          <input className="field" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type an answer" autoCapitalize="words" enterKeyHint="send" />
          <button className="btn primary" type="submit" style={{ flex: 'none' }}>Add</button>
        </form>
      )}
      <Countdown view={view} now={now} />
      <div className="tiny">Your team's list ({list.filter((e) => !e.struck).length}). Tap an answer to cross it out if your team disagrees.</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, overflowY: 'auto' }}>
        {[...list].reverse().map((e) => (
          <button key={e.id} className="btn small" disabled={review} onClick={() => send('player:huddleToggle', { id: e.id })}
            style={{ justifyContent: 'space-between', display: 'flex', textAlign: 'left', textDecoration: e.struck ? 'line-through' : 'none', opacity: e.struck ? 0.5 : 1 }}>
            <span>{e.text}</span><span className="tiny">{e.by}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Bench({ view, me, team }) {
  const c = view.cur;
  const p = view.phase;
  const seat = c.a && c.b ? `${c.a.name} vs ${c.b.name}` : '';
  const line = me.isKing ? 'You are the King!' : me.onDeck ? "You're up next for your team!" : me.linePos ? `You're #${me.linePos} in your team's line.` : '';
  if (p === 'deck' || p === 'foReady' || p === 'faceoff') {
    return <Big sub={`${seat}. ${line}`}>SHH… FACE-OFF!</Big>;
  }
  return (
    <>
      <div className="pill quiet" style={{ alignSelf: 'center' }}><span className="dot" style={{ background: '#fff' }} />QUIET · NO HELP</div>
      <Big sub={seat ? `In the hot seat: ${seat}` : 'Watch the TV.'} color={me.onDeck ? team.color : undefined}>
        {me.onDeck ? "YOU'RE ON DECK!" : 'WATCH THE TV'}
      </Big>
      <div className="tiny" style={{ textAlign: 'center' }}>{line}{me.onDeck ? '' : ' Your team can help only when the game says HUDDLE.'}</div>
    </>
  );
}

function ResultView({ view, me }) {
  const r = view.result;
  const myTeamPts = (r.lines || []).filter((l) => l.team === me.team).reduce((s, l) => s + l.pts, 0);
  const iWon = r.winner === me.pid;
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, textAlign: 'center' }}>
      {(r.crown === 'new' || r.crown === 'take' || r.crown === 'defend' || r.crown === 'legend') && iWon && <Crown size={64} />}
      <div className="pc" style={{ fontSize: 38, lineHeight: 1.05 }}>{iWon ? (r.crown === 'legend' ? 'YOU ARE A LEGEND!' : r.crown === 'defend' ? 'YOU KEPT THE CROWN!' : r.crown ? 'YOU TOOK THE CROWN!' : 'NICE ONE!') : r.headline.toUpperCase()}</div>
      <div style={{ fontSize: 18, color: 'var(--ink-2)' }}>{r.sub}</div>
      {myTeamPts !== 0 && <div className="pc" style={{ fontSize: 34, color: myTeamPts > 0 ? 'var(--green)' : 'var(--red)' }}>{myTeamPts > 0 ? '+' : ''}{myTeamPts} for your team</div>}
    </div>
  );
}
