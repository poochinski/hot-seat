import { useState } from 'react';
import { useGame, useTicker, send } from '../socket';
import { Crown, fmt, FoPicture, DeckIcon } from '../components/ui';
import { timeLeft, roundOver, roundTitle, roundLength } from './Display';

const PHASE_LABEL = {
  lobby: 'Lobby', roundIntro: 'Round title card', vote: 'Silent team vote', preSpin: 'Ready to spin', spin: 'Spinning the wheels', ovy: 'Old vs Young intro', read: 'Reading the question',
  ready: 'Waiting for you to show it', buzz: 'Buzzers are live', answer: 'Answering', steal: 'Steal chance', rescue: 'Team rescue', reveal: 'Answer revealed',
  deck: 'Spinning for a deck', deckReady: 'Deck is ready', foReady: 'Face-Off starting', faceoff: 'Face-Off', result: 'Result', huddle: 'Team Huddle',
  huddleReview: 'Check the huddle answers', huddleReveal: 'Huddle results', standings: 'End of round', finale: 'Game over',
};

export default function Host() {
  const { view, connected } = useGame('host');
  const now = useTicker(250);
  if (!view) return <div className="host pt-bg"><div className="pc" style={{ fontSize: 32 }}>Connecting…</div></div>;
  const secs = view.deadline ? Math.max(0, Math.ceil((view.deadline - now) / 1000)) : null;
  return (
    <div className="host pt-bg">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div className="row" style={{ gap: 14 }}>
          <div className="pc" style={{ fontSize: 30 }}>HOT SEAT · HOST</div>
          <span className="pill dark" style={{ fontSize: 14 }}>{PHASE_LABEL[view.phase] || view.phase}{secs !== null ? ` · ${secs}s` : ''}</span>
          {view.practice && <span className="pill gold" style={{ fontSize: 12, padding: '4px 10px' }}>Practice · scores don't count</span>}
          {view.round > 0 && <span className="tiny">Round {view.round} · {view.roundName}{timeLeft(view, now) ? ` · ${view.roundCounter ? `${view.roundCounter.num} of ${Math.max(view.roundCounter.num, view.roundCounter.target)}` : timeLeft(view, now).toLowerCase()}` : ''}</span>}
        </div>
        <div className="row">
          {!connected && <span className="pill quiet" style={{ fontSize: 13 }}>Reconnecting…</span>}
          {view.canEndRound && <EndRound view={view} />}
          <a className="tiny" href="/tv" target="_blank" rel="noreferrer" style={{ color: 'var(--cyan)' }}>Open TV screen ↗</a>
        </div>
      </div>
      {view.phase === 'lobby' ? <Lobby view={view} /> : <Live view={view} now={now} />}
    </div>
  );
}

// Always on screen during a round: stop it now and go to the scores.
function EndRound({ view }) {
  const intro = view.phase === 'roundIntro';
  const last = view.round >= view.roundCount;
  const scored = ['reveal', 'result', 'huddleReveal'].includes(view.phase);
  const title = last ? 'the final round' : `Round ${view.round}`;
  const go = () => {
    const what = intro ? `Skip ${title}?` : `End ${title} now?${scored ? '' : " The turn being played won't count."}`;
    if (window.confirm(`${what} ${last ? 'This goes to the final results.' : `Next up is ${view.nextRoundName}.`} Scores so far are kept.`)) send('host:endRoundNow');
  };
  return <button className="btn small" style={{ borderColor: 'var(--gold)' }} onClick={go}>{intro ? 'Skip this round' : 'End round now'} ⏭</button>;
}

// ─── lobby ───────────────────────────────────────────────────────────────────
const PRACTICE = [
  { game: 'trivia', label: 'Spin Trivia', need: 2, desc: 'One buzzer duel' },
  { game: 'faceoff', label: 'Face-Off', need: 2, desc: 'Spin for a deck, beat the clock' },
  { game: 'huddle', label: 'Team Huddle', need: 1, desc: 'Teams type a list' },
];

// Try one game outside the real game: one turn with whoever has joined, then back to the lobby.
function Practice({ players }) {
  return (
    <div className="card" style={{ borderColor: 'var(--gold)', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
        <div className="pc" style={{ fontSize: 22, color: 'var(--gold)' }}>TRY A GAME</div>
        <span className="tiny">One turn for practice. Scores don't count; it comes back here after.</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
        {PRACTICE.map((p) => {
          const ok = players.length >= p.need;
          return (
            <button key={p.game} className="btn" disabled={!ok} onClick={() => send('host:practice', { game: p.game })} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
              <span>{p.label}</span>
              <span className="tiny" style={{ fontWeight: 500 }}>{ok ? p.desc : `Needs ${p.need} ${p.need === 1 ? 'player' : 'players'}`}</span>
            </button>
          );
        })}
      </div>
      {players.length >= 2 && <div className="tiny">If everyone is on one team, practice splits them up first.</div>}
    </div>
  );
}

function Lobby({ view }) {
  const s = view.settings;
  const players = view.players || [];
  const canStart = view.teams.every((t) => t.members.length > 0);
  const setting = (key, label, options) => (
    <div className="row" style={{ justifyContent: 'space-between' }}>
      <span className="muted">{label}</span>
      <div className="row" style={{ gap: 6 }}>
        {options.map(([val, text]) => (
          <button key={val} className="btn small" style={{ background: s[key] === val ? 'var(--blue)' : undefined }} onClick={() => send('host:settings', { [key]: val })}>{text}</button>
        ))}
      </div>
    </div>
  );
  return (
    <div className="host-grid">
      <div className="card" style={{ flex: '2 1 520px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div className="pc" style={{ fontSize: 26 }}>PLAYERS ({players.length})</div>
          <div className="row">
            <button className="btn small" onClick={() => send('host:autoBalance')}>Shuffle teams</button>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
          {view.teams.map((t) => (
            <div key={t.id} className="card" style={{ borderColor: t.color }}>
              <TeamName team={t} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 10 }}>
                {players.filter((p) => p.team === t.id).map((p) => (
                  <div key={p.pid} className="row" style={{ justifyContent: 'space-between', gap: 6 }}>
                    <span className="row" style={{ gap: 8 }}>
                      <span className="dot" style={{ background: p.connected ? 'var(--green)' : '#666' }} />
                      <b>{p.name}</b>
                    </span>
                    <span className="row" style={{ gap: 6 }}>
                      <button className="btn small" onClick={() => send('host:moveTeam', { pid: p.pid, team: t.id === 'A' ? 'B' : 'A' })}>Switch</button>
                      <button className="btn small ghost" aria-label={`Remove ${p.name}`} onClick={() => { if (window.confirm(`Remove ${p.name}?`)) send('host:kick', { pid: p.pid }); }}>✕</button>
                    </span>
                  </div>
                ))}
                {!players.some((p) => p.team === t.id) && <span className="tiny">Nobody yet</span>}
              </div>
            </div>
          ))}
        </div>
        <div className="tiny">Players join at <b style={{ color: '#fff' }}>{window.location.origin.replace(/^https?:\/\//, '')}/play</b> or by scanning the QR code on the TV.</div>
        <Practice players={players} />
      </div>

      <div className="card" style={{ flex: '1 1 320px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="pc" style={{ fontSize: 26 }}>GAME SETTINGS</div>
        {setting('roundMins', 'Round 1: Spin Trivia', [[15, '15 min'], [18, '18 min'], [20, '20 min']])}
        {setting('huddleLists', 'Round 2: Team Huddle', [[4, '4 lists'], [5, '5 lists'], [6, '6 lists']])}
        {setting('faceoffs', 'Final: Face-Offs', [[6, '6'], [8, '8'], [10, '10']])}
        <SoundControls view={view} />
        {setting('voteAt', 'Silent vote opens at', [[3, '3 wins'], [4, '4 wins'], [5, '5 wins'], [0, 'Off']])}
        {setting('buzzMode', 'Buzzers open', [['auto', 'After a pause'], ['host', 'When I tap']])}
        {setting('faceoffSecs', 'Face-Off clock', [[25, '25s'], [30, '30s'], [45, '45s'], [60, '60s']])}
        {setting('huddleSecs', 'Team Huddle time', [[60, '60s'], [90, '90s'], [120, '120s']])}
        <div className="tiny">Round 1: Spin Trivia, about {s.roundMins} minutes. Round 2: Team Huddle, {s.huddleLists} lists. Final round: Face-Off, {s.faceoffs} matches. You can add one more at the end of any round.</div>
        <button className="btn primary big" disabled={!canStart} onClick={() => send('host:start')}>START THE GAME</button>
        {!canStart && <div className="tiny">Each team needs at least one player.</div>}
      </div>
    </div>
  );
}

// What plays on the TV. Works before and during a game.
function SoundControls({ view }) {
  const now = view.settings.sound ?? 2;
  return (
    <div className="row" style={{ justifyContent: 'space-between', gap: 8 }}>
      <span className="muted">TV sound</span>
      <div className="row" style={{ gap: 6 }}>
        {[[2, 'All'], [1, 'No music'], [0, 'Off']].map(([val, text]) => (
          <button key={val} className="btn small" aria-pressed={now === val} style={{ background: now === val ? 'var(--blue)' : undefined }} onClick={() => send('host:settings', { sound: val })}>{text}</button>
        ))}
        <button className="btn small ghost" disabled={now === 0} onClick={() => send('host:testSound')}>Test</button>
      </div>
    </div>
  );
}

function TeamName({ team }) {
  const [name, setName] = useState(team.name);
  return (
    <div className="row" style={{ gap: 8 }}>
      <span className="dot" style={{ background: team.color, width: 14, height: 14 }} />
      <input className="field" style={{ minHeight: 40, fontSize: 18, padding: '6px 10px', flex: 1 }} value={name} maxLength={16}
        onChange={(e) => setName(e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur(); }} onBlur={() => send('host:renameTeam', { team: team.id, name })} enterKeyHint="done" aria-label={`Name for ${team.name}`} />
    </div>
  );
}

// ─── live game ───────────────────────────────────────────────────────────────
function Live({ view, now }) {
  const [tools, setTools] = useState(false);
  return (
    <div className="host-grid">
      <div style={{ flex: '2 1 560px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Scoreboard view={view} />
        <Main view={view} now={now} />
      </div>
      <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Lineups view={view} />
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button className="btn small" onClick={() => setTools(!tools)}>{tools ? 'Hide host tools' : 'Show host tools'}</button>
          {tools && <Tools view={view} />}
        </div>
      </div>
    </div>
  );
}

function Scoreboard({ view }) {
  return (
    <div className="row" style={{ gap: 12 }}>
      {view.teams.map((t) => (
        <div key={t.id} className="card" style={{ flex: 1, borderColor: t.color, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="tiny">{t.name}</div>
            <div className="pc" style={{ fontSize: 40, lineHeight: 1 }}>{fmt(t.score)}</div>
          </div>
          {view.king?.team === t.id && <div className="row" style={{ gap: 6 }}><Crown /><b>{view.king.name}</b><span className="tiny">×{view.king.streak}{view.kingPays > 100 ? ` · next win ${view.kingPays}` : ''}</span></div>}
        </div>
      ))}
    </div>
  );
}

function Matchup({ view }) {
  const c = view.cur;
  if (!c?.a || !c?.b) return null;
  return (
    <div className="row" style={{ gap: 8, fontSize: 18 }}>
      <b>{c.a.name}</b><span className="tiny">vs</span><b>{c.b.name}</b>
      {c.game === 'ovy' && <span className="tiny">({c.ovyMode} on each team)</span>}
    </div>
  );
}

function Main({ view, now }) {
  const c = view.cur;
  const p = view.phase;
  const over = !view.practice && roundOver(view, now);
  const next = (label, cls = 'primary') => <button className={`btn big ${cls}`} onClick={() => send('host:next')}>{label}</button>;

  if (p === 'roundIntro') {
    return (
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="tiny">Round {view.round} title card is on the TV</div>
        <div className="pc" style={{ fontSize: 34 }}>{(view.roundName || '').toUpperCase()}</div>
        <ol style={{ margin: 0, paddingLeft: 22, lineHeight: 1.5 }}>{view.roundRules.map((r, i) => <li key={i}>{r}</li>)}</ol>
        <div className="muted">Give everyone a second to read it. This round: {roundLength(view)}{view.roundCounter ? '.' : '. The clock starts when you tap start.'}</div>
        {next(`START ${roundTitle(view.round, view)} ▶`)}
      </div>
    );
  }
  if (p === 'standings') {
    return <div className="card">{<StandingsInfo view={view} />}{next(`${roundTitle(view.round + 1, view)}: ${(view.nextRoundName || '').toUpperCase()} ▶`)}</div>;
  }
  if (p === 'finale') {
    return (
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="pc" style={{ fontSize: 30 }}>GAME OVER</div>
        <div className="muted">The TV is showing the winner and awards.</div>
        <button className="btn primary big" onClick={() => send('host:lobby')}>NEW GAME (SAME PLAYERS)</button>
      </div>
    );
  }
  if (!c) return null;

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div className="pc" style={{ fontSize: 28 }}>{c.label.toUpperCase()}{c.decade && c.game !== 'faceoff' ? ` · ${c.decade} · ${c.topic}` : ''}</div>
        <Matchup view={view} />
      </div>

      {p === 'vote' && c.vote && (
        <>
          <div className="muted">Everyone except the two in the seat is voting on their phone.</div>
          {view.teams.map((t) => <div key={t.id}>{t.name}: {c.vote.lockedCount[t.id]} of {c.vote.voterCount[t.id]} locked in</div>)}
          {next('CLOSE THE VOTE NOW', '')}
        </>
      )}
      {p === 'preSpin' && (
        <>
          <div className="muted">{c.game === 'faceoff' ? 'The slot machine is on the TV. Spin it to pick the deck.' : c.vote ? 'The votes are in and the picked slices are growing on the TV.' : 'The wheels are on the TV, waiting for you.'}</div>
          <button className="btn big primary" style={{ fontSize: 30, minHeight: 92 }} onClick={() => send('host:spin')}>{c.game === 'faceoff' ? 'SPIN FOR A DECK ▶' : 'SPIN THE WHEELS ▶'}</button>
        </>
      )}
      {(p === 'spin' || p === 'ovy') && <div className="muted">The wheels are spinning. Here's what's coming up. It stays off the TV until you show it.</div>}
      {c.huddle && (p === 'spin' || p === 'ready') && (
        <div style={{ background: 'rgba(5,8,32,.6)', borderRadius: 12, padding: 12 }}>
          <div style={{ fontSize: 20, fontWeight: 700 }}>{c.huddle.prompt}</div>
          <div className="tiny">{c.huddle.total} possible answers · {c.huddle.secs} seconds once it starts</div>
        </div>
      )}

      {c.q && <QuestionCard view={view} />}

      {p === 'ready' && (
        <>
          <div className="muted">Only you can see this. When everyone's ready, put it on the TV{c.game !== 'huddle' && view.settings.buzzMode === 'host' ? ', read it out loud, then open the buzzers' : ''}.</div>
          <div className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>
            <button className="btn big primary" style={{ flex: 2 }} onClick={() => send('host:showQuestion')}>{c.game === 'huddle' ? 'START THE HUDDLE ▶' : 'SHOW THE QUESTION ▶'}</button>
            {c.q && <button className="btn big" style={{ flex: 1, fontSize: 18 }} onClick={() => send('host:void')}>Different question</button>}
          </div>
        </>
      )}

      {p === 'read' && <>{view.settings.buzzMode === 'host' && <div className="muted">Read the question out loud, then open the buzzers.</div>}{next('OPEN BUZZERS NOW')}</>}
      {p === 'buzz' && <><div className="muted">Waiting for a buzz… if nobody buzzes, it goes to a team rescue.</div>{next('NOBODY BUZZED → TEAM RESCUE', '')}</>}
      {(p === 'answer' || p === 'steal') && (
        <>
          <div style={{ fontSize: 20 }}><b>{c.duel.answerer === c.a.pid ? c.a.name : c.b.name}</b> {p === 'steal' ? 'gets the steal.' : 'buzzed in.'} <span className="muted">Tap the answer they say out loud:</span></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 10 }}>
            {c.q.options.map((o, i) => (
              <button key={i} className={'btn big' + (i === c.q.correct ? ' green' : '')} style={{ fontSize: 21, textAlign: 'left', justifyContent: 'flex-start' }} disabled={c.duel.eliminated.includes(i)} onClick={() => send('host:answerFor', { idx: i })}>{'ABCD'[i]}. {o}{i === c.q.correct ? '  ✓' : ''}</button>
            ))}
          </div>
          <div className="row" style={{ justifyContent: 'space-between', gap: 10 }}>
            <span className="tiny">The green one is right. The clock doesn't count them wrong on its own; you decide.</span>
            <button className={'btn small' + (view.deadline && now >= view.deadline ? ' red' : '')} onClick={() => send('host:timeUp')}>Out of time / no answer</button>
          </div>
        </>
      )}
      {p === 'rescue' && <><div className="muted">Team rescue: each team locks one answer on any phone. {view.teams.map((t) => `${t.name}: ${c.duel.rescueLocked[t.id] ? 'locked ✓' : 'thinking'}`).join(' · ')}</div>{next('CLOSE THE RESCUE', '')}</>}

      {(p === 'deck' || p === 'deckReady') && (
        <>
          <div className="row" style={{ gap: 14 }}>
            <DeckIcon icon={c.deckSpin.items[c.deckSpin.idx].icon} size={56} />
            <div><div className="tiny">{p === 'deck' ? 'Spinning. It will land on:' : 'The deck is:'}</div><div style={{ fontSize: 24, fontWeight: 700 }}>{c.deckSpin.items[c.deckSpin.idx].name}</div></div>
          </div>
          <div className="muted">{c.b.name} goes first. Start when both players are ready.</div>
          <div className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>
            <button className="btn big primary" style={{ flex: 2 }} disabled={p === 'deck'} onClick={() => send('host:next')}>START THE FACE-OFF ▶</button>
            <button className="btn big" style={{ flex: 1, fontSize: 18 }} disabled={p === 'deck'} onClick={() => send('host:respinDeck')}>Spin again</button>
          </div>
        </>
      )}
      {(p === 'foReady' || p === 'faceoff') && <FaceOffControls view={view} now={now} />}
      {(p === 'huddle' || p === 'huddleReview') && <HuddleControls view={view} />}

      {(p === 'reveal' || p === 'result' || p === 'huddleReveal') && view.result && (
        <>
          <div className="pc" style={{ fontSize: 30 }}>{view.result.headline}</div>
          <div className="muted">{view.result.sub}</div>
          <div className="row">{view.result.lines.map((l, i) => <span key={i} className="pill dark" style={{ fontSize: 13 }}>{l.pts > 0 ? '+' : ''}{l.pts} {view.teams.find((t) => t.id === l.team)?.name} · {l.label}</span>)}</div>
          {next(view.practice ? 'DONE, BACK TO THE LOBBY ▶' : over ? (view.round >= view.roundCount ? 'SEE THE FINAL RESULTS ▶' : 'END OF ROUND ▶') : 'NEXT TURN ▶')}
          {over && <button className="btn" onClick={() => send('host:oneMore')}>{view.roundCounter ? `Play one more ${view.roundCounter.unit} first` : 'Play one more turn first'}</button>}
        </>
      )}
    </div>
  );
}

function QuestionCard({ view }) {
  const q = view.cur.q;
  return (
    <div style={{ background: 'rgba(5,8,32,.6)', borderRadius: 12, padding: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ fontSize: 20, fontWeight: 700 }}>{q.text}</div>
      {q.options.map((o, i) => (
        <div key={i} style={{ fontSize: 17, color: i === q.correct ? 'var(--green)' : 'var(--ink-2)', fontWeight: i === q.correct ? 700 : 500 }}>
          {'ABCD'[i]}. {o} {i === q.correct ? ' ✓ answer' : ''}
        </div>
      ))}
      {q.fact && <div className="tiny">Fun fact for the reveal: {q.fact}</div>}
    </div>
  );
}

function FaceOffControls({ view, now }) {
  const c = view.cur;
  const f = c.fo;
  const ready = view.phase === 'foReady';
  const active = f.active === c.a.pid ? c.a : c.b;
  const rem = (pid) => {
    const base = f.clocks[pid] || 0;
    if (!f.running || pid !== f.active) return base;
    return Math.max(0, base - (now - view.serverNow) * (f.speed || 1));
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        {[c.a, c.b].map((pl) => (
          <div key={pl.pid} style={{ fontSize: 18, fontWeight: pl.pid === f.active ? 800 : 500, color: pl.pid === f.active ? '#fff' : 'var(--ink-3)' }}>
            {pl.name}: {(rem(pl.pid) / 1000).toFixed(1)}s
          </div>
        ))}
      </div>
      {ready ? <div className="pc" style={{ fontSize: 26 }}>Starting… {active.name} goes first</div> : (
        <>
          <div className="tiny">{active.name} is up. Picture {f.num} of {f.total}:</div>
          <div className="row" style={{ gap: 14 }}>
            <FoPicture fo={f} size={96} textWidth={230} />
            <div>
              <div className="pc" style={{ fontSize: 44, lineHeight: 1 }}>{(f.name || '').toUpperCase()}</div>
              {f.alias?.length > 0 && <div className="tiny">Also OK: {f.alias.join(', ')}</div>}
              <div className="tiny">{f.next ? `Next: ${f.next}` : 'Last picture! Most time left wins.'}</div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
            <button className="btn green big" style={{ minHeight: 110, fontSize: 34 }} disabled={f.passing} onClick={() => send('host:foCorrect')}>✓ CORRECT</button>
            <button className="btn red big" style={{ minHeight: 110, fontSize: 28 }} disabled={f.passing} onClick={() => send('host:foPass')}>PASS</button>
          </div>
          <div className="tiny">Correct switches the clock to the other player. Pass shows the answer for 3 seconds while their clock keeps running. If the pictures run out, whoever has more time left wins.</div>
        </>
      )}
    </div>
  );
}

function HuddleControls({ view }) {
  const c = view.cur;
  const h = c.huddle;
  const review = view.phase === 'huddleReview';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ fontSize: 20, fontWeight: 700 }}>{h.prompt}</div>
      {review && <div className="muted">Green answers matched automatically. Tap any close answer the game missed to count it, then reveal.</div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
        {view.teams.map((t) => (
          <div key={t.id} className="card" style={{ borderColor: t.color, padding: 10 }}>
            <b>{t.name}</b> <span className="tiny">({h.counts[t.id]} answers)</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 6 }}>
              {(h.lists?.[t.id] || []).map((e) => {
                const ok = e.match >= 0;
                const color = e.struck ? '#777' : ok ? 'var(--green)' : e.accepted ? 'var(--gold)' : 'var(--ink-2)';
                return (
                  <button key={e.id} className="btn small" disabled={!review || e.struck || ok} onClick={() => send('host:huddleAccept', { team: t.id, id: e.id })}
                    style={{ justifyContent: 'flex-start', textAlign: 'left', color, textDecoration: e.struck ? 'line-through' : 'none', opacity: 1 }}>
                    {ok ? '✓ ' : e.accepted ? '★ ' : ''}{e.text} <span className="tiny"> · {e.by}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <button className="btn big primary" onClick={() => send('host:next')}>{review ? 'REVEAL THE ANSWERS ▶' : "TIME'S UP (END EARLY)"}</button>
    </div>
  );
}

function StandingsInfo({ view }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div className="pc" style={{ fontSize: 30 }}>END OF ROUND {view.round}</div>
      <div className="muted">Scores are on the TV. Next up: {view.nextRoundName}.</div>
    </div>
  );
}

function Lineups({ view }) {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="pc" style={{ fontSize: 22 }}>LINEUPS</div>
      {view.teams.map((t) => (
        <div key={t.id}>
          <div className="tiny" style={{ color: t.color, fontWeight: 700 }}>{t.name}{view.king?.team === t.id ? ` · 👑 ${view.king.name}` : ''}</div>
          <div style={{ fontSize: 15, lineHeight: 1.5 }}>
            {t.lineup.map((p, i) => <span key={p.pid} style={{ opacity: p.connected ? 1 : 0.4 }}>{i ? ' → ' : ''}{p.name}</span>)}
          </div>
        </div>
      ))}
      <div className="tiny">Faded names are offline. They're skipped until their phone reconnects.</div>
    </div>
  );
}

function Tools({ view }) {
  const [team, setTeam] = useState('A');
  const c = view.cur;
  const canVoid = c?.q && ['ready', 'read', 'buzz', 'answer', 'steal', 'rescue'].includes(view.phase);
  const canSwap = c?.isCrownGame && view.king && ['vote', 'preSpin', 'spin', 'ready', 'read', 'deck', 'deckReady'].includes(view.phase);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <button className="btn small" disabled={!canVoid} onClick={() => send('host:void')}>New question (same players)</button>
      <button className="btn small" disabled={!canSwap} onClick={() => send('host:swapChallenger')}>Swap the challenger (send to back of line)</button>
      <button className="btn small" onClick={() => { if (window.confirm('Skip this turn? No points are awarded.')) send('host:skipTurn'); }}>Skip this turn</button>
      <div className="row" style={{ gap: 6 }}>
        {view.teams.map((t) => <button key={t.id} className="btn small" style={{ background: team === t.id ? t.color : undefined, color: team === t.id ? '#050820' : undefined }} onClick={() => setTeam(t.id)}>{t.name}</button>)}
      </div>
      <div className="row" style={{ gap: 6 }}>
        {[-100, -50, 50, 100].map((d) => <button key={d} className="btn small" onClick={() => send('host:adjust', { team, delta: d })}>{d > 0 ? '+' : ''}{d}</button>)}
      </div>
      <div className="tiny">Score fixes and the −50 blurt penalty go to the selected team.</div>
      <SoundControls view={view} />
      <div className="tiny" style={{ marginTop: 4 }}>Team names. Tap one to change it:</div>
      {view.teams.map((t) => <TeamName key={t.id} team={t} />)}
      <button className="btn small" disabled={!view.roundEndsAt && !view.roundCounter?.num} onClick={() => { if (window.confirm('End this round after the current turn?')) send('host:endRound'); }}>End the round after this turn</button>
      <button className="btn small" onClick={() => { if (window.confirm('End the game now and show the final scores?')) send('host:endGame'); }}>End game now</button>
      <button className="btn small red" onClick={() => { if (window.confirm('Go back to the lobby? Scores reset, players stay.')) send('host:lobby'); }}>Back to lobby</button>
    </div>
  );
}
