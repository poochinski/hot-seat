// Bot players + an auto-advancing host for trying the screens against a running server.
// Usage: node server/test/bots.js http://localhost:5000 [players=6] [hostDelayMs=2500]
const { io } = require('socket.io-client');

const URL = process.argv[2] || 'http://localhost:5000';
const COUNT = Number(process.argv[3] || 6);
const HOST_DELAY = Number(process.argv[4] || 2500);
const NAMES = [['Grandpa John', 1948], ['Mia', 2009], ['Aunt Sue', 1979], ['Jake', 2012], ['Nana', 1951], ['Uncle Rob', 1983], ['Lily', 2015], ['Cousin Ty', 1999]];
const GUESSES = ['Abbey Road', 'Revolver', 'Help', 'Rachel', 'Ross', 'Monica', 'Toy Story', 'Up', 'Cars', 'Chiefs', 'Seahawks', 'Kim', 'Arya', 'Jim', 'Dwight', 'Thriller', 'Beat It', 'Gilligan', 'Skipper', 'Marcia', 'Red', '1989', 'Cowboys', 'Armstrong', 'Return of the Jedi', 'Billie Jean'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rnd = (a) => a[Math.floor(Math.random() * a.length)];

function connect(role, pid) {
  const s = io(URL, { transports: ['websocket'], forceNew: true });
  s.on('connect', () => s.emit('hello', { role, pid }));
  return s;
}

const host = connect('host');
const acted = new Set();
let phase = null;
let configured = false;
host.on('view', async (v) => {
  phase = v.phase;
  if ((v.phase === 'answer' || v.phase === 'steal') && v.deadline && v.serverNow >= v.deadline) host.emit('host:timeUp'); // host calls time
  if (!configured && v.phase === 'lobby' && process.env.QUICK) {
    configured = true;
    host.emit('host:settings', { roundMins: 5, huddleLists: 2, faceoffs: 3, faceoffSecs: 20, huddleSecs: 30 });
  }
  const key = v.phase + ':' + (v.cur?.id || '') + ':' + v.round + ':' + v.turn;
  if (acted.has(key)) return;
  if (['reveal', 'result', 'huddleReveal', 'standings'].includes(v.phase)) {
    acted.add(key);
    await sleep(HOST_DELAY);
    if (phase === v.phase) host.emit('host:next');
  }
  if (v.phase === 'roundIntro') {
    acted.add(key);
    await sleep(HOST_DELAY);
    if (phase === 'roundIntro') host.emit('host:next');
  }
  if (v.phase === 'preSpin') { acted.add(key); await sleep(2500); host.emit('host:spin'); return; }
  if (v.phase === 'deckReady') { acted.add(key); await sleep(2500); host.emit('host:next'); return; }
  if (v.phase === 'ready') {
    acted.add(key);
    await sleep(HOST_DELAY);
    if (phase === 'ready') host.emit('host:showQuestion');
  }
  if (v.phase === 'huddleReview') {
    acted.add(key);
    await sleep(HOST_DELAY);
    host.emit('host:next');
  }
  if (v.phase === 'faceoff') {
    acted.add(key);
    while (phase === 'faceoff') {
      await sleep(1400);
      if (phase === 'faceoff') host.emit(Math.random() < 0.7 ? 'host:foCorrect' : 'host:foPass');
    }
  }
});

NAMES.slice(0, COUNT).forEach(([name, year], i) => {
  const pid = `bot-${i}`;
  const s = connect('player', pid);
  const seen = new Set();
  s.on('view', async (v) => {
    const me = v.me || {};
    if (!me.joined && !seen.has('join')) { seen.add('join'); s.emit('player:join', { name }); return; }
    const k = (x) => x + ':' + v.phase + ':' + (v.cur?.id || '') + ':' + (me.armId || '');
    if (me.canBuzz && me.armId && !seen.has(k('b'))) {
      seen.add(k('b'));
      await sleep(900 + Math.random() * 1500);
      s.emit('player:buzz', { armId: me.armId, rt: 600 + Math.random() * 900 });
    }
    if (me.mustAnswer && !seen.has(k('a'))) {
      seen.add(k('a'));
      await sleep(2500);
      const opts = [0, 1, 2, 3].filter((x) => !(v.cur.duel.eliminated || []).includes(x));
      host.emit('host:answerFor', { idx: rnd(opts) }); // said out loud, the host taps it
    }
    if (v.phase === 'rescue' && !me.teamRescue && !seen.has(k('r'))) {
      seen.add(k('r'));
      await sleep(2500 + Math.random() * 3000);
      const opts = [0, 1, 2, 3].filter((x) => !(v.cur.duel.eliminated || []).includes(x));
      s.emit('player:answer', { idx: rnd(opts) });
    }
    if (me.voteEligible && !me.voteLocked && !seen.has(k('v'))) {
      seen.add(k('v'));
      await sleep(2000 + Math.random() * 4000);
      s.emit('player:vote', { alloc: { d: Math.floor(Math.random() * v.cur.wheels.decades.length), t: Math.floor(Math.random() * v.cur.wheels.topics.length) } });
      s.emit('player:voteLock');
    }
    if (v.phase === 'huddle' && !seen.has(k('h'))) {
      seen.add(k('h'));
      for (let j = 0; j < 4; j++) { await sleep(1500 + Math.random() * 2000); s.emit('player:huddleAdd', { text: rnd(GUESSES) }); }
    }
  });
});

console.log(`bots connected to ${URL}`);
