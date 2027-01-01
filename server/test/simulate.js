// Plays complete games with bot players over real sockets, fast-forwarded.
// Usage: node server/test/simulate.js [games]
process.env.HOTSEAT_SPEED = process.env.HOTSEAT_SPEED || '25';
process.env.PORT = process.env.PORT || '5099';
// a throwaway question file, so tests never touch real edits
process.env.HOTSEAT_AUTO_PHOTOS = 'off';
process.env.HOTSEAT_DATA_FILE = require('path').join(require('os').tmpdir(), `hotseat-test-${process.pid}.json`);
delete process.env.DATABASE_URL;
require('../index.js');
const { io } = require('socket.io-client');

const URL = `http://localhost:${process.env.PORT}`;
const GAMES = Number(process.argv[2] || 2);
const NAMES = [['Grandpa John', 1948], ['Nana', 1951], ['Dad', 1986], ['Aunt Sue', 1979], ['Mia', 2009], ['Jake', 2012], ['Lily', 2015], ['Uncle Rob', 1983], ['Cousin Ty', 1999]];
const GUESSES = ['Abbey Road', 'Revolver', 'Help', 'Rachel', 'Ross', 'Toy Story', 'Up', 'Cars', 'Chiefs', 'Seahawks', 'Kim', 'Arya', 'Jim', 'Dwight', 'Thriller', 'Beat It', 'Gilligan', 'Skipper', 'Marcia', 'Red', '1989', 'cowboys', 'Armstrong', 'Return of the Jedi', 'blorp'];

let errors = 0;
const fail = (msg) => { errors += 1; console.error('  ✗', msg); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rnd = (arr) => arr[Math.floor(Math.random() * arr.length)];

function connect(role, pid) {
  const s = io(URL, { transports: ['websocket'], forceNew: true });
  s.on('connect', () => s.emit('hello', { role, pid }));
  return s;
}

function checkInvariants(v) {
  if (!v.teams) return;
  const kingPid = v.king?.pid;
  v.teams.forEach((t) => {
    if (!Number.isFinite(t.score)) fail(`team ${t.id} score is ${t.score}`);
    if (v.phase === 'lobby') return;
    const ids = t.lineup.map((x) => x.pid);
    if (new Set(ids).size !== ids.length) fail(`duplicate in lineup ${t.id}: ${ids}`);
    t.members.forEach((m) => {
      const inLine = ids.includes(m.pid);
      if (m.pid === kingPid && inLine) fail(`king ${m.name} is still in the lineup`);
      if (m.pid !== kingPid && !inLine) fail(`${m.name} is missing from lineup ${t.id}`);
    });
  });
  if (v.cur?.q && v.cur.q.correct !== undefined && !['reveal'].includes(v.phase) && v.__role !== 'host') fail('answer leaked to a non-host screen');
  if (v.__role !== 'host' && ['preSpin', 'spin', 'ovy', 'ready'].includes(v.phase) && (v.cur?.q || v.cur?.huddle?.prompt)) fail(`question shown early on a ${v.__role} screen (${v.phase})`);
}

async function playGame(gameNo) {
  console.log(`\n▶ game ${gameNo}`);
  const host = connect('host');
  const display = connect('display');
  const stats = { phases: {}, games: {}, turns: 0, crowns: {} };
  let lastPhase = null;
  let lastView = null;
  let done = null;
  const finished = new Promise((r) => { done = r; });
  const acted = new Set();

  display.on('view', (v) => {
    v.__role = 'display';
    checkInvariants(v);
  });

  host.on('view', async (v) => {
    v.__role = 'host';
    checkInvariants(v);
    // like a real host: when an answer clock runs out with no answer, call time
    if ((v.phase === 'answer' || v.phase === 'steal') && v.deadline && v.serverNow >= v.deadline) host.emit('host:timeUp');
    if (v.phase !== lastPhase) {
      stats.phases[v.phase] = (stats.phases[v.phase] || 0) + 1;
      lastPhase = v.phase; lastView = v;
      if (v.phase === 'deck') { stats.turns += 1; stats.games[`r${v.round}:${v.cur.game}`] = (stats.games[`r${v.round}:${v.cur.game}`] || 0) + 1; if (v.round !== 3) fail(`Face-Off in round ${v.round}`); }
      if (v.phase === 'standings' && v.round === 2 && v.roundCounter.done !== 6) fail(`round 2 played ${v.roundCounter.done} lists, wanted 5 + 1 more`);
      if (v.phase === 'finale' && v.roundCounter?.done !== 6) fail(`round 3 played ${v.roundCounter?.done} Face-Offs, wanted 6`);
      if (v.phase === 'spin') {
        stats.turns += 1;
        const key2 = `r${v.round}:${v.cur.game}`;
        stats.games[key2] = (stats.games[key2] || 0) + 1;
        if (v.round === 1 && v.cur.game !== 'trivia') fail(`round 1 dealt ${v.cur.game}`);
        if (v.round === 2 && v.cur.game !== 'huddle') fail(`round 2 dealt ${v.cur.game}`);
        if (v.round === 3) fail('round 3 should not spin');
      }
      if (v.result?.crown) stats.crowns[v.result.crown] = (stats.crowns[v.result.crown] || 0) + 1;
    }
    const key = v.phase + ':' + (v.cur?.id || '') + ':' + v.round + ':' + v.turn;
    if (v.phase === 'lobby' && (v.players || []).length >= NAMES.length && !acted.has('start' + gameNo)) {
      acted.add('start' + gameNo);
      host.emit('host:settings', { roundMins: 3, voteAt: gameNo % 2 ? 1 : 4 }); // every other game votes early and often
      host.emit('host:autoBalance');
      await sleep(50);
      host.emit('host:start');
    }
    if (v.phase === 'roundIntro' && !acted.has(key)) {
      acted.add(key);
      if (!v.roundName || !v.roundRules.length) fail('round title card has no name or rules');
      await sleep(30);
      host.emit('host:next');
    }
    if (['reveal', 'result', 'huddleReveal', 'standings'].includes(v.phase) && !acted.has(key)) {
      acted.add(key);
      if (v.phase !== 'standings' && !v.result) fail(`no result in ${v.phase}`);
      if (v.phase === 'reveal' && v.cur?.q?.correct === undefined) fail('host missing correct answer');
      await sleep(30);
      // the host adds one extra list at the end of round 2
      if (v.round === 2 && v.phase === 'huddleReveal' && v.roundCounter.done === 5 && v.roundCounter.target === 5) { host.emit('host:oneMore'); return; }
      host.emit('host:next');
    }
    if (v.phase === 'preSpin' && !acted.has(key)) { acted.add(key); if (v.cur.q || v.cur.huddle || v.cur.decade) fail('the result showed before the spin'); await sleep(80); host.emit('host:spin'); return; }
    if (v.phase === 'deckReady' && !acted.has(key)) { acted.add(key); await sleep(30); host.emit('host:next'); return; }
    if (v.phase === 'ready' && !acted.has(key)) {
      acted.add(key);
      if (v.cur.game !== 'huddle' && !v.cur.q) fail('host cannot see the question while it waits');
      if (v.cur.game === 'huddle' && !v.cur.huddle.prompt) fail('host cannot see the huddle prompt while it waits');
      await sleep(30);
      host.emit('host:showQuestion');
    }
    if (v.phase === 'huddleReview' && !acted.has(key)) {
      acted.add(key);
      const extra = (v.cur.huddle.lists.A || []).find((e) => e.match < 0 && !e.struck);
      if (extra) host.emit('host:huddleAccept', { team: 'A', id: extra.id });
      await sleep(30);
      host.emit('host:next');
    }
    if (v.phase === 'faceoff' && !acted.has(key)) {
      acted.add(key);
      const loop = async () => {
        while (lastPhase === 'faceoff') {
          await sleep(120);
          host.emit(Math.random() < 0.75 ? 'host:foCorrect' : 'host:foPass');
        }
      };
      loop();
    }
    if (v.phase === 'finale' && !acted.has('finale' + gameNo)) {
      acted.add('finale' + gameNo);
      if (!v.awards) fail('no awards at finale');
      console.log('  final', v.teams.map((t) => `${t.name} ${t.score}`).join(' · '), '| awards', v.awards.map((a) => a.label).join(', '));
      done();
    }
  });

  await sleep(200);
  const bots = NAMES.map(([name, year], i) => {
    const pid = `bot${gameNo}-${i}`;
    const s = connect('player', pid);
    const seen = new Set();
    s.on('view', async (v) => {
      v.__role = 'player';
      checkInvariants(v);
      const me = v.me || {};
      if (!me.joined && !seen.has('join')) { seen.add('join'); s.emit('player:join', { name }); return; }
      const k = (x) => x + ':' + v.phase + ':' + (v.cur?.id || '') + ':' + (me.armId || '');
      if (me.canBuzz && me.armId && !seen.has(k('buzz'))) {
        seen.add(k('buzz'));
        if (Math.random() < 0.85) { await sleep(20 + Math.random() * 120); s.emit('player:buzz', { armId: me.armId, rt: 200 + Math.random() * 900 }); }
      }
      if (me.mustAnswer && !seen.has(k('ans'))) {
        seen.add(k('ans'));
        await sleep(30);
        const opts = [0, 1, 2, 3].filter((i2) => !(v.cur.duel.eliminated || []).includes(i2));
        // the player says it out loud; the host taps it (sometimes calls time instead)
        if (Math.random() < 0.1) host.emit('host:timeUp'); else host.emit('host:answerFor', { idx: rnd(opts) });
      }
      if (v.phase === 'rescue' && !me.teamRescue && !seen.has(k('res')) && Math.random() < 0.5) {
        seen.add(k('res'));
        const opts = [0, 1, 2, 3].filter((i2) => !(v.cur.duel.eliminated || []).includes(i2));
        s.emit('player:answer', { idx: rnd(opts) });
      }
      if (me.voteEligible && !me.voteLocked && !seen.has(k('vote'))) {
        seen.add(k('vote'));
        s.emit('player:vote', { alloc: { d: Math.floor(Math.random() * v.cur.wheels.decades.length), t: Math.floor(Math.random() * v.cur.wheels.topics.length) } });
        if (Math.random() < 0.8) s.emit('player:voteLock');
      }
      if (v.phase === 'huddle' && !seen.has(k('hud'))) {
        seen.add(k('hud'));
        for (let j = 0; j < 3; j++) { s.emit('player:huddleAdd', { text: rnd(GUESSES) }); await sleep(40); }
        const list = me.huddleList || [];
        if (list[0]) s.emit('player:huddleToggle', { id: list[0].id });
      }
    });
    return { s, pid, name, year };
  });

  // drop one bot mid-game and bring it back with the same id
  setTimeout(() => {
    const b = bots[2];
    b.s.disconnect();
    setTimeout(() => {
      const s2 = connect('player', b.pid);
      s2.on('view', (v) => {
        if (v.me && !v.me.joined) fail(`${b.name} lost their seat after reconnecting`);
      });
      b.s2 = s2;
    }, 400);
  }, 2500);

  const timeout = setTimeout(() => { fail(`game did not finish in time (stuck in ${lastPhase}, answerer ${JSON.stringify(lastView?.cur?.duel?.answerer)}, deadline in ${lastView?.deadline ? lastView.deadline - Date.now() : 'none'} ms)`); done(); }, 120000);
  await finished;
  clearTimeout(timeout);
  console.log('  turns', stats.turns, 'games', JSON.stringify(stats.games), 'crowns', JSON.stringify(stats.crowns));
  console.log('  phases', JSON.stringify(stats.phases));
  host.emit('host:lobby');
  await sleep(200);
  bots.forEach((b) => { b.s.disconnect(); if (b.s2) b.s2.disconnect(); });
  // remove bots for the next game
  host.disconnect();
  display.disconnect();
}

(async () => {
  for (let g = 1; g <= GAMES; g++) {
    // new game: kick leftover players first
    const h = connect('host');
    await new Promise((r) => h.once('view', r));
    await new Promise((r) => {
      h.once('view', (v) => { (v.players || []).forEach((p) => h.emit('host:kick', { pid: p.pid })); r(); });
      h.emit('hello', { role: 'host' });
    });
    await sleep(100);
    h.disconnect();
    await playGame(g);
  }
  console.log(errors ? `\n✗ ${errors} problems` : '\n✓ all games finished cleanly');
  process.exit(errors ? 1 : 0);
})();
