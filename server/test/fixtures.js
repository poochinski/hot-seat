// Drives the real engine through every phase and saves what the TV would show,
// for the /preview page. Usage: node server/test/fixtures.js
const fs = require('fs');
const path = require('path');
const { Game } = require('../game');
const { HUDDLE: CORE } = require('../data/huddle');
const { MORE } = require('../data/huddle-more');
const HUDDLE = [...CORE, ...MORE];

const g = new Game(() => {});
const PEOPLE = [
  ['Grandpa John', 1948, 'A'], ['Nana', 1951, 'B'], ['Dad', 1986, 'A'], ['Aunt Sue', 1979, 'B'],
  ['Mia', 2009, 'A'], ['Jake', 2012, 'B'], ['Uncle Rob', 1983, 'A'], ['Lily', 2015, 'B'],
  ['Alexandra', 1988, 'B'], ['Cousin Ty', 1999, 'A'],
];
const id = (name) => 'p' + PEOPLE.findIndex((x) => x[0] === name);
PEOPLE.forEach(([n, y, t], i) => { g.join('p' + i, n, y); g.p('p' + i).team = t; });

const out = [];
const snap = (name, title) => out.push({ name, title, view: JSON.parse(JSON.stringify(g.view('display'))) });
const Q = (decade, topic, text, options, correct, fact) => ({ id: 'q' + out.length, decade, topic, text, options, correct, fact });
// sample screens pick their own question, so make sure it's on the wheels they show
const onWheels = (d, t) => {
  const w = g.cur.wheels;
  if (w && w.decades.includes(d) && w.topics.includes(t)) return;
  const some = (all, x) => { const i = all.indexOf(x); const rest = all.filter((y) => y !== x && (all.indexOf(y) + i) % 2); return all.filter((y) => y === x || rest.includes(y)); };
  const { DECADES, TOPICS } = require('../data/categories');
  g.cur.wheels = { decades: some(DECADES, d), topics: some(TOPICS, t), decadeW: null, topicW: null };
};
const setQ = (q) => { onWheels(q.decade, q.topic); g.cur.q = q; g.cur.decade = q.decade; g.cur.topic = q.topic; if (g.cur.spin) Object.assign(g.cur.spin, { decade: q.decade, topic: q.topic }); };
const lineup = (team, names) => { g.team(team).lineup = names.map(id); };
const scores = (a, b) => { g.team('A').score = a; g.team('B').score = b; };

snap('lobby', 'Lobby: join with the QR code');

// ─── Round 1, King of the Hill: Spin Trivia on an empty throne ─────────────
g.start();
snap('round1-intro', 'Round 1 title card: King of the Hill');
g.startRound();
g.clearAll();
lineup('A', ['Dad', 'Grandpa John', 'Mia', 'Uncle Rob', 'Cousin Ty']);
lineup('B', ['Aunt Sue', 'Nana', 'Jake', 'Lily', 'Alexandra']);
g.cur = { id: 'turn1', game: 'trivia', a: id('Dad'), b: id('Aunt Sue'), kingAtStart: null };
onWheels("'80s", 'Movies');
g.setPhase('preSpin');
snap('prespin', 'The wheels wait for the host to spin');
setQ(Q("'80s", 'Movies', 'Which 1985 movie sent Marty McFly back in time in a DeLorean?', ['The Terminator', 'Back to the Future', 'Ghostbusters', "Ferris Bueller's Day Off"], 1));
g.startSpin();
snap('spin', 'The wheels pick a decade and a category');
g.afterSpin();
snap('ready', 'After the spin: waits until the host shows the question');
g.showQuestion();
snap('read', 'Spin Trivia: reading the question');
g.openBuzz();
snap('buzz', 'Spin Trivia: buzzers live');
g.buzz(id('Aunt Sue'), g.cur.duel.armId, 512);
g.buzz(id('Dad'), g.cur.duel.armId, 734);
snap('answer', 'Spin Trivia: fastest buzz answers');
g.answer(id('Aunt Sue'), 2);
snap('steal', 'Spin Trivia: wrong answer, steal chance');
g.answer(id('Dad'), 0);
snap('rescue', 'Team rescue: both teams talk it over');
g.rescueAnswer(id('Grandpa John'), 1);
g.rescueAnswer(id('Nana'), 3);
snap('reveal-rescue', 'Reveal: a team rescue (crown unchanged)');

// ─── a King on a streak: silent vote, then the challenger takes the crown ───
g.clearAll();
scores(1250, 1100);
g.king = { pid: id('Grandpa John'), team: 'A', streak: 5 };
lineup('A', ['Mia', 'Uncle Rob', 'Cousin Ty', 'Dad']);
lineup('B', ['Jake', 'Lily', 'Alexandra', 'Aunt Sue', 'Nana']);
g.turn = 6;
g.bag = ['trivia'];
g.nextTurn();
if (g.phase !== 'vote') throw new Error('expected a vote, got ' + g.phase);
g.cur.wheels = { decades: ["'50s", "'60s", "'80s", '2000s', '2020s'], topics: ['Music', 'TV', 'Sports', 'Pop Culture'], decadeW: null, topicW: null };
g.castVote(id('Mia'), { d: 1, t: 0 }); g.lockVote(id('Mia'));
g.castVote(id('Uncle Rob'), { d: 1, t: 2 }); g.lockVote(id('Uncle Rob'));
g.castVote(id('Lily'), { d: 1, t: 0 }); g.lockVote(id('Lily'));
g.castVote(id('Alexandra'), { d: 3, t: 0 });
snap('vote', 'Silent vote: everyone picks a decade and a category');
g.closeVote();
snap('spin-voted', 'The votes are in: the picked slices grow, then it waits for the host to spin');
g.cur.decade = "'60s"; g.cur.topic = 'Music'; g.startSpin();
snap('spin-vote', 'Spin after a vote: the voted slices grow, then it spins');
setQ(Q("'60s", 'Music', 'Which Motown group was led by Diana Ross?', ['The Temptations', 'The Ronettes', 'The Supremes', 'The Shirelles'], 2));
g.afterSpin();
g.showQuestion();
g.openBuzz();
g.buzz(id('Jake'), g.cur.duel.armId, 388);
g.buzz(id('Grandpa John'), g.cur.duel.armId, 640);
snap('answer-king', 'King vs challenger: the challenger buzzed first');
g.answer(id('Jake'), 2);
snap('reveal-crown', 'Reveal: the challenger takes the crown');

// ─── end of round 1 → round 2 title card ─────────────────────────────────────
g.clearAll();
scores(1650, 1900);
g.king = { pid: id('Alexandra'), team: 'B', streak: 1 };
lineup('B', ['Aunt Sue', 'Nana', 'Lily', 'Jake']);
lineup('A', ['Uncle Rob', 'Cousin Ty', 'Dad', 'Mia', 'Grandpa John']);
g.turn = 11;
g.roundEndsAt = Date.now() - 1;
g.nextTurn();
snap('standings', 'End of round 1: standings');
g.nextRound();
snap('round2-intro', 'Round 2 title card: Team Huddle');
g.startRound();

// ─── Team Huddle ────────────────────────────────────────────────────────────
function huddle(prompt, adds, nameSuffix, title) {
  g.clearAll();
  g.bag = ['huddle'];
  g.nextTurn();
  if (nameSuffix === '') snap('huddle-prespin', 'Team Huddle: the wheels wait for the host to spin');
  g.spinNow();
  g.roundDone = nameSuffix === '' ? 1 : 3;
  const h = HUDDLE.find((x) => x.prompt === prompt);
  g.cur.huddle = { prompt: h.prompt, answers: h.answers, secs: h.secs || 90, lists: { A: [], B: [] } };
  g.cur.decade = h.d; g.cur.topic = h.t; g.cur.spin.decade = h.d; g.cur.spin.topic = h.t;
  onWheels(h.d, h.t);
  g.afterSpin();
  if (nameSuffix === '') snap('huddle-ready', 'Team Huddle: waits until the host starts it');
  g.showQuestion();
  adds.forEach(([who, text]) => g.huddleAdd(id(who), text));
  if (nameSuffix === '') snap('huddle', 'Team Huddle: both teams talk and type');
  g.endHuddle();
  if (nameSuffix === '') snap('huddleReview', 'Team Huddle: pens down while the host checks');
  g.huddleReveal();
  snap('huddleReveal' + nameSuffix, title);
}
huddle("Name the Beatles' studio albums", [
  ['Grandpa John', 'Abbey Road'], ['Mia', 'Help'], ['Dad', 'Revolver'], ['Grandpa John', 'Rubber Soul'], ['Uncle Rob', 'White Album'], ['Dad', 'Let It Be'], ['Cousin Ty', 'Yellow Submarine'],
  ['Nana', 'Sgt Pepper'], ['Nana', 'Abbey Road'], ['Aunt Sue', 'Let it be'], ['Alexandra', 'Magical Mystery Tour'], ['Jake', 'Hey Jude'],
], '', 'Team Huddle reveal: who got what');
huddle('Name all 32 NFL teams (team names are fine)', [
  ['Dad', 'Seahawks'], ['Dad', 'Chiefs'], ['Mia', 'Eagles'], ['Uncle Rob', 'Cowboys'], ['Cousin Ty', '49ers'], ['Grandpa John', 'Packers'], ['Dad', 'Bears'], ['Mia', 'Bills'], ['Cousin Ty', 'Raiders'], ['Uncle Rob', 'Broncos'], ['Dad', 'Steelers'], ['Mia', 'Patriots'],
  ['Alexandra', 'Seahawks'], ['Jake', 'Chiefs'], ['Aunt Sue', 'Giants'], ['Nana', 'Jets'], ['Lily', 'Dolphins'], ['Alexandra', 'Rams'], ['Jake', 'Chargers'], ['Aunt Sue', 'Vikings'], ['Nana', 'Lions'], ['Jake', 'Ravens'],
], '-big', 'Team Huddle reveal: a big board (32 answers)');
huddle('Alaska and Hawaii became states in 1959. Name the 50 states!', [
  ...['Oregon', 'Washington', 'Idaho', 'Nevada', 'Texas', 'Florida', 'Maine', 'North Carolina', 'Ohio', 'Utah', 'Alaska', 'Iowa'].map((x) => ['Dad', x]),
  ...['Oregon', 'Hawaii', 'New York', 'Georgia', 'Montana', 'West Virginia', 'Massachusetts', 'Kansas', 'Texas', 'Vermont'].map((x) => ['Nana', x]),
], '-states', 'Team Huddle reveal: the biggest board (50 states)');

// ─── Face-Off ───────────────────────────────────────────────────────────────
g.clearAll();
g.roundDone = 5;
g.phase = 'huddleReveal';
g.endRound();
snap('standings2', 'End of round 2: the final round is next');
g.nextRound();
snap('round3-intro', 'Final round title card: Face-Off');
g.startRound();
g.clearAll();
g.roundDone = 2;
g.bag = ['faceoff'];
g.turn = 1;
g.nextTurn();
const deckId = (name) => require('../store').activeDecks().find((d) => d.name === name).id;
g.cur.deckSpin = { id: 'slot1', deck: deckId('Wild Animals'), reel: require('../store').activeDecks().slice(0, 12).map((d) => d.id).filter((x) => x !== deckId('Wild Animals')).concat(deckId('Wild Animals')) };
snap('deck-wait', 'Face-Off: the slot machine waits for the host');
g.spinDeck();
snap('deck', 'Face-Off: the slot machine picks the deck');
g.setPhase('deckReady');
snap('deck-ready', 'Face-Off: the deck has landed');
g.startFaceOff();
snap('foReady', 'Face-Off: get ready');
g.foStart();
g.clear('foTick');
const f = g.cur.fo;
f.clocks[g.cur.a] = 31400; f.clocks[g.cur.b] = 26800; f.counts[g.cur.a] = 6; f.counts[g.cur.b] = 7;
f.runningSince = Date.now();
f.idx = 3;
snap('faceoff', 'Face-Off: name it, the clock switches');
const pictureItems = f.items;
f.items = require('../store').activeDecks().find((d) => d.name === 'Idioms').items;
f.deckName = 'Idioms';
snap('faceoff-text', 'Face-Off with a fill-in-the-blank deck');
f.items = require('../store').activeDecks().find((d) => d.name === 'U.S. States').items;
f.deckName = 'U.S. States';
snap('faceoff-map', 'Face-Off with a map deck');
f.items = pictureItems;
f.deckName = 'Wild Animals';
g.foPass();
snap('faceoff-pass', 'Face-Off: a pass shows the answer');
f.passUntil = null;
g.foEnd(g.cur.b);
snap('result-faceoff', 'Face-Off result: the winner keeps or takes the crown');

// ─── finale ──────────────────────────────────────────────────────────────────
g.clearAll();
scores(4350, 3900);
g.king = { pid: id('Mia'), team: 'A', streak: 2 };
g.p(id('Jake')).stats = { correct: 7, wrong: 1, steals: 1, bestStreak: 5, faceoffWins: 0 };
g.p(id('Mia')).stats = { correct: 9, wrong: 2, steals: 2, bestStreak: 3, faceoffWins: 1 };
g.p(id('Grandpa John')).stats = { correct: 6, wrong: 0, steals: 3, bestStreak: 4, faceoffWins: 0 };
g.p(id('Aunt Sue')).stats = { correct: 4, wrong: 3, steals: 0, bestStreak: 2, faceoffWins: 2 };
g.finale();
snap('finale', 'Finale: the winner and awards');

g.clearAll();
const dest = path.join(__dirname, '../../client/src/preview/fixtures.json');
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, JSON.stringify(out));
console.log(`wrote ${out.length} screens to ${path.relative(process.cwd(), dest)}:`, out.map((x) => x.name).join(', '));
process.exit(0);
