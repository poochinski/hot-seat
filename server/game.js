// Hot Seat game engine. The server owns all state; screens only send intents.
const bank = require('./store');
const { DECADES, TOPICS } = require('./data/categories');
const { keyOf, findAnswer } = require('./match');

const GAME_LABEL = { trivia: 'Spin Trivia', faceoff: 'Face-Off', huddle: 'Team Huddle', ovy: 'Old vs Young' };
const CROWN_GAMES = new Set(['trivia', 'faceoff']);

// The night's rounds. A round either runs on a clock (`clock` names the minutes setting; when
// time is up, the turn in progress finishes) or for a number of turns (`count` names the setting).
// (Old vs Young is switched off for now; its code is kept for a later round.)
const ROUND_PLAN = [
  {
    name: 'King of the Hill', games: ['trivia'], clock: 'roundMins',
    rules: (st) => [
      'Head-to-head Spin Trivia: first to buzz answers out loud',
      `Every right answer is worth ${POINTS.correct}`,
      'Win and you stay on the throne until someone beats you',
      ...(st.voteAt > 0 ? [`${st.voteAt} in a row starts the silent vote, and each win after that pays ${POINTS.climb} more`] : []),
      'Beat the King and it all starts over',
    ],
  },
  {
    name: 'Team Huddle', games: ['huddle'], count: 'huddleLists', unit: 'list',
    rules: [
      'Two wheels pick a decade and a category',
      'Your whole team names as many as you can before time runs out',
      'Talk it over and type your answers on any phone',
      '25 points for every right answer',
    ],
  },
  {
    name: 'Face-Off', games: ['faceoff'], count: 'faceoffs', unit: 'Face-Off',
    rules: [
      'One on one. The slot machine picks the picture deck',
      'Name the picture and the clock switches to the other player',
      'Hit zero and you lose',
      '200 points a win, and the crown is on the line',
    ],
  },
];

const POINTS = {
  correct: 100, rescue: 50,
  climb: 50, // once the vote is on, each of the King's wins pays this much more than the last
  faceoff: 200, huddleItem: 25, ovy: 100, penalty: -50,
};

// HOTSEAT_SPEED speeds every timer up for automated tests (1 = real time).
const SPEED = Math.max(1, Number(process.env.HOTSEAT_SPEED || 1));
const dur = (ms) => Math.round(ms / SPEED);

const SPIN_MS = 5800; // the wheels land by ~4.3s, then the result stays up for a moment
const GROW_MS = 1500; // after a vote, the voted slices grow before the wheels can spin
const TAP_GUARD_MS = 500; // a double tap on the button before this one can't start the spin
const DECK_SPIN_MS = 4600;
const WHEEL = { decades: 5, topics: 4 }; // slices on each wheel
const OVY_INTRO_MS = 5500;
const FO_READY_MS = 3500;
const PASS_MS = 3000;
const BUZZ_WINDOW_MS = 300;

const BETWEEN_TURNS = ['reveal', 'result', 'huddleReveal'];

const DEFAULTS = {
  sound: 2, // the TV: 2 effects and music, 1 effects only, 0 off
  roundMins: 18, huddleLists: 5, faceoffs: 6, voteAt: 4,
  buzzSecs: 10, answerSecs: 15, stealSecs: 12, rescueSecs: 20,
  voteSecs: 25, huddleSecs: 90, faceoffSecs: 25, 
  buzzMode: 'auto', // 'auto' = buzzers open after a reading pause, 'host' = the host opens them
};

const TEAM_DEFAULTS = [
  { id: 'A', name: 'Team One', color: '#FF3EC8' },
  { id: 'B', name: 'Team Two', color: '#3DE1FF' },
];

// "Team One wins", but "The Smiths win"
const verb = (name, word) => `${name} ${/s$/i.test(name) ? word : word + 's'}`;

function rid() { return Math.random().toString(36).slice(2, 10); }
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

class Game {
  constructor(onChange) {
    this.onChange = onChange || (() => {});
    this.timers = {};
    this.settings = { ...DEFAULTS };
    this.players = new Map();
    this.teams = TEAM_DEFAULTS.map((t) => ({ ...t, score: 0, lineup: [] }));
    this.usedQ = new Set();
    this.usedH = new Set();
    this.usedDecks = [];
    this.resetPlay();
  }

  // ─── plumbing ───────────────────────────────────────────────────────────────
  changed() { this.onChange(); }

  safe(fn) {
    try { fn(); } catch (e) { console.error('[game]', e); }
    this.changed();
  }

  clear(name) {
    if (this.timers[name]) { clearTimeout(this.timers[name]); clearInterval(this.timers[name]); }
    delete this.timers[name];
  }

  clearAll() { Object.keys(this.timers).forEach((k) => this.clear(k)); }

  setPhase(phase, ms, onTimeout) {
    this.clear('phase');
    this.phase = phase;
    this.deadline = ms ? Date.now() + ms : null;
    if (ms && onTimeout) this.timers.phase = setTimeout(() => this.safe(onTimeout), ms);
  }

  resetPlay() {
    this.clearAll();
    this.practice = null;
    this.phase = 'lobby';
    this.deadline = null;
    this.round = 0;
    this.turn = 0;
    this.roundEndsAt = null;
    this.roundTarget = null; // how many turns this round has, when it runs on a count
    this.roundDone = 0;
    this.bag = [];
    this.king = null;
    this.cur = null;
    this.result = null;
    this.voted = undefined; // slices held over from the last vote
    this.retry = new Set();
    this.history = [];
    this.teams.forEach((t) => { t.score = 0; t.lineup = []; });
    this.players.forEach((p) => { p.stats = freshStats(); });
  }

  get mult() { return ROUND_PLAN[this.round - 1]?.double ? 2 : 1; }
  get plan() { return ROUND_PLAN[this.round - 1] || null; }
  team(id) { return this.teams.find((t) => t.id === id); }
  other(id) { return id === 'A' ? 'B' : 'A'; }
  p(pid) { return this.players.get(pid); }
  name(pid) { return this.p(pid)?.name || '???'; }

  // ─── players & teams ────────────────────────────────────────────────────────
  attach(pid) {
    const p = this.p(pid);
    if (!p) return;
    p.sockets = (p.sockets || 0) + 1;
    p.connected = true;
  }

  detach(pid) {
    const p = this.p(pid);
    if (!p) return;
    p.sockets = Math.max(0, (p.sockets || 1) - 1);
    p.connected = p.sockets > 0;
  }

  join(pid, name, birthYear) {
    if (!pid) return;
    const cleanName = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 20);
    if (!cleanName) return;
    const year = Number(birthYear);
    const nowYear = new Date().getFullYear();
    const cleanYear = Number.isInteger(year) && year >= 1915 && year <= nowYear ? year : null;
    const existing = this.p(pid);
    if (existing) {
      existing.name = cleanName;
      existing.birthYear = cleanYear;
      return;
    }
    if (this.players.size >= 40) return;
    const counts = this.teams.map((t) => [...this.players.values()].filter((p) => p.team === t.id).length);
    const team = counts[0] <= counts[1] ? 'A' : 'B';
    this.players.set(pid, {
      pid, name: cleanName, birthYear: cleanYear, team, connected: true, sockets: 1, stats: freshStats(),
      joinedAt: Date.now(),
    });
    if (this.phase !== 'lobby') this.team(team).lineup.push(pid);
  }

  members(teamId) { return [...this.players.values()].filter((p) => p.team === teamId); }

  removeFromLineups(pid) {
    this.teams.forEach((t) => { t.lineup = t.lineup.filter((x) => x !== pid); });
  }

  toBack(pid) {
    const p = this.p(pid);
    if (!p) return;
    const t = this.team(p.team);
    t.lineup = t.lineup.filter((x) => x !== pid);
    t.lineup.push(pid);
  }

  onDeck(teamId) {
    const t = this.team(teamId);
    const kingPid = this.king?.pid;
    const list = t.lineup.filter((pid) => this.p(pid) && pid !== kingPid);
    return list.find((pid) => this.p(pid).connected) || list[0] || null;
  }

  moveTeam(pid, teamId) {
    const p = this.p(pid);
    if (!p || !this.team(teamId) || p.team === teamId) return;
    if (this.king?.pid === pid) return;
    if (this.cur && (this.cur.a === pid || this.cur.b === pid) && this.phase !== 'lobby') return;
    p.team = teamId;
    if (this.phase !== 'lobby') {
      this.removeFromLineups(pid);
      this.team(teamId).lineup.push(pid);
    }
  }

  autoBalance() {
    if (this.phase !== 'lobby') return;
    const ps = [...this.players.values()];
    const years = ps.map((p) => p.birthYear).filter(Boolean).sort((a, b) => a - b);
    const median = years.length ? years[Math.floor(years.length / 2)] : 1990;
    const sorted = shuffle(ps).sort((a, b) => (a.birthYear || median) - (b.birthYear || median));
    // snake draft by age: A B B A A B B A ...
    sorted.forEach((p, i) => { p.team = (i % 4 === 0 || i % 4 === 3) ? 'A' : 'B'; });
  }

  kick(pid) {
    const p = this.p(pid);
    if (!p) return;
    const inSeat = this.cur && (this.cur.a === pid || this.cur.b === pid);
    this.players.delete(pid);
    this.removeFromLineups(pid);
    if (this.king?.pid === pid) this.king = null;
    this.retry.delete(pid);
    if (inSeat && !['lobby', 'roundIntro', 'standings', 'finale', 'reveal', 'result', 'huddleReveal'].includes(this.phase)) {
      this.skipTurn('A player in the seat left the game.');
    }
  }

  renameTeam(teamId, name) {
    const t = this.team(teamId);
    const clean = String(name || '').trim().slice(0, 16);
    if (t && clean) t.name = clean;
  }

  updateSettings(s) {
    if (!s || typeof s !== 'object') return;
    const allowed = {
      roundMins: [3, 40], huddleLists: [1, 15], faceoffs: [1, 20], voteAt: [0, 8], sound: [0, 2],
      huddleSecs: [30, 180], faceoffSecs: [20, 90], answerSecs: [5, 30], rescueSecs: [10, 40],
    };
    Object.entries(allowed).forEach(([k, [lo, hi]]) => {
      if (s[k] !== undefined && Number.isFinite(Number(s[k]))) this.settings[k] = clamp(Math.round(Number(s[k])), lo, hi);
    });
    if (s.buzzMode === 'auto' || s.buzzMode === 'host') this.settings.buzzMode = s.buzzMode;
  }

  // ─── game flow ──────────────────────────────────────────────────────────────
  start() {
    if (this.phase !== 'lobby') return;
    const A = this.members('A');
    const B = this.members('B');
    if (!A.length || !B.length) return;
    this.resetPlay();
    this.teams.forEach((t) => { t.lineup = shuffle(this.members(t.id).map((p) => p.pid)); });
    this.round = 1;
    this.turn = 0;
    this.setPhase('roundIntro');
  }

  // Practice: the host tries one game (one turn) from the lobby, with whoever has joined.
  // Nothing counts: afterwards everything resets and the lobby comes back.
  practiceNeeds(game) {
    const n = this.players.size;
    return game === 'huddle' ? n >= 1 : n >= 2;
  }

  startPractice(game) {
    if (this.phase !== 'lobby' || !['trivia', 'faceoff', 'huddle'].includes(game) || !this.practiceNeeds(game)) return;
    // with only a couple of people joined, make sure both teams have someone
    if (game !== 'huddle' && (!this.members('A').length || !this.members('B').length)) this.autoBalance();
    this.resetPlay();
    this.teams.forEach((t) => { t.lineup = shuffle(this.members(t.id).map((p) => p.pid)); });
    this.practice = game;
    this.bag = [game];
    this.nextTurn();
  }

  endPractice() {
    this.resetPlay();
    this.setPhase('lobby');
  }

  // The host starts the round from its title card; a round clock starts now.
  startRound() {
    if (this.phase !== 'roundIntro') return;
    this.turn = 0;
    this.bag = this.buildBag();
    this.roundDone = 0;
    this.roundTarget = this.plan.count ? this.settings[this.plan.count] : null;
    this.roundEndsAt = this.plan.clock ? Date.now() + dur(this.settings[this.plan.clock] * 60000) : null;
    this.nextTurn();
  }

  buildBag() {
    const games = this.plan ? this.plan.games : ['trivia'];
    if (games.length === 1) return Array(40).fill(games[0]);
    // shuffled pairs, so no game type comes up more than twice in a row
    const bag = [];
    for (let i = 0; i < 20; i++) bag.push(...shuffle(games));
    return bag;
  }

  endRound() {
    this.clearAll();
    this.roundEndsAt = null;
    this.roundTarget = null;
    if (this.round >= ROUND_PLAN.length) return this.finale();
    this.setPhase('standings');
  }

  canEndRound() {
    return !this.practice && this.round > 0 && !['lobby', 'standings', 'finale'].includes(this.phase);
  }

  // The host ends the round right now, whatever is happening. Points already awarded stay;
  // a turn that hasn't been scored yet is dropped. Works on a title card too, to skip a round.
  endRoundNow() {
    if (!this.canEndRound()) return;
    this.result = null;
    this.endRound();
  }

  // Host tool: the round ends once the current turn is done.
  endRoundSoon() {
    if (!this.roundEndsAt && !this.roundTarget) return;
    const between = BETWEEN_TURNS.includes(this.phase);
    if (this.roundEndsAt) this.roundEndsAt = Date.now();
    else this.roundTarget = Math.max(1, this.roundDone + (between ? 0 : 1));
    if (between) return;
    if (['preSpin', 'spin', 'ready', 'vote', 'deck', 'deckReady'].includes(this.phase)) this.endRound();
  }

  roundOver() {
    if (this.roundTarget) return this.roundDone >= this.roundTarget;
    return !!this.roundEndsAt && Date.now() >= this.roundEndsAt;
  }

  // The round is over but the host wants one more turn before moving on.
  oneMore() {
    if (this.practice || !BETWEEN_TURNS.includes(this.phase) || !this.roundOver()) return;
    if (this.roundTarget) this.roundTarget = this.roundDone + 1;
    this.nextTurn(true);
  }

  nextTurn(force = false) {
    this.clearAll();
    this.result = null;
    if (this.practice && this.turn > 0) return this.endPractice();
    if (this.turn > 0 && !force && this.roundOver()) return this.endRound();
    this.turn += 1;
    if (!this.bag.length) this.bag = this.buildBag();
    const game = this.bag.shift();
    this.cur = { id: rid(), game };

    if (game === 'huddle') return this.setupHuddle();
    if (game === 'ovy') return this.setupOvy();

    const [a, b] = this.crownPair();
    if (!a || !b) return this.skipTurn('Each team needs at least one player.');
    this.cur.a = a;
    this.cur.b = b;
    this.cur.kingAtStart = this.king ? { ...this.king } : null;

    // Face-Off spins a slot machine of picture decks instead of the wheels
    if (game === 'faceoff') { this.setupDeckSpin(); return this.waitToSpin(); }
    if (this.king && this.settings.voteAt > 0 && this.king.streak >= this.settings.voteAt) return this.startVote();
    this.voted = undefined; // no vote this time, so nothing is held over
    this.cur.wheels = this.buildWheels(this.availableCombos());
    this.waitToSpin();
  }

  nextRound() {
    if (this.phase !== 'standings') return;
    this.round += 1;
    this.turn = 0;
    this.setPhase('roundIntro');
  }

  crownPair() {
    if (this.king && this.p(this.king.pid)) {
      return [this.king.pid, this.onDeck(this.other(this.king.team))];
    }
    this.king = null;
    return [this.onDeck('A'), this.onDeck('B')];
  }

  skipTurn(reason) {
    this.clearAll();
    this.result = { kind: 'skip', headline: 'Turn skipped', sub: reason || 'The host skipped this turn.', lines: [] };
    this.setPhase('result');
  }

  // ─── questions ──────────────────────────────────────────────────────────────
  availableCombos(decades) {
    const seen = new Map();
    bank.activeTrivia().forEach((q) => {
      if (this.usedQ.has(q.id)) return;
      if (decades && !decades.includes(q.d)) return;
      seen.set(q.d + '|' + q.t, { decade: q.d, topic: q.t });
    });
    if (!seen.size) {
      if (decades) return this.availableCombos();
      this.usedQ.clear();
      return this.availableCombos();
    }
    return [...seen.values()];
  }

  useQuestion(decade, topic) {
    const all = bank.activeTrivia();
    const fresh = all.filter((q) => !this.usedQ.has(q.id));
    let pool = fresh.filter((q) => q.d === decade && q.t === topic);
    if (!pool.length) pool = fresh.filter((q) => q.d === decade);
    if (!pool.length) pool = fresh;
    if (!pool.length) { this.usedQ.clear(); pool = all; }
    const src = pick(pool);
    this.usedQ.add(src.id);
    const order = shuffle([0, 1, 2, 3]);
    this.cur.decade = src.d;
    this.cur.topic = src.t;
    this.cur.q = {
      id: rid(), decade: src.d, topic: src.t, text: src.q,
      options: order.map((o) => src.a[o]), correct: order.indexOf(0), fact: src.f || null,
    };
  }

  // ─── the two wheels ─────────────────────────────────────────────────────────
  // Each spin shows only some of the decades and categories, and both wheels change every time:
  // whatever sat out last time gets first call on the free slices. `keep` holds voted slices over.
  wheelSide(all, size, prev, keep, minNew) {
    const n = Math.min(size, all.length);
    const kept = keep.filter((x) => all.includes(x)).slice(0, Math.max(0, n - minNew));
    const rested = shuffle(all.filter((x) => !prev.includes(x) && !kept.includes(x)));
    const others = shuffle(all.filter((x) => prev.includes(x) && !kept.includes(x)));
    const slots = n - kept.length;
    const fresh = Math.min(slots, rested.length, minNew + Math.floor(Math.random() * Math.max(1, rested.length - minNew + 1)));
    const on = new Set([...kept, ...rested.slice(0, fresh), ...others, ...rested.slice(fresh)].slice(0, n));
    return all.filter((x) => on.has(x));
  }

  buildWheels(combos, keep = { decades: [], topics: [] }) {
    const has = new Set(combos.map((x) => x.decade + '|' + x.topic));
    // a slice that was held over and lost its votes sits this one out
    const left = (list, field, drop, size) => {
      const all = list.filter((v) => combos.some((x) => x[field] === v));
      const rest = all.filter((v) => !(drop || []).includes(v));
      return rest.length >= size ? rest : all;
    };
    const decades = left(DECADES, 'decade', keep.dropD, WHEEL.decades);
    const topics = left(TOPICS, 'topic', keep.dropT, WHEEL.topics);
    const prev = this.lastWheels || { decades: [], topics: [] };
    let best = null;
    for (let i = 0; i < 60; i++) {
      const w = {
        decades: this.wheelSide(decades, WHEEL.decades, prev.decades, keep.decades, 2),
        topics: this.wheelSide(topics, WHEEL.topics, prev.topics, keep.topics, 1),
      };
      // every slice needs something to land on with the other wheel
      const dead = w.decades.filter((d) => !w.topics.some((t) => has.has(d + '|' + t))).length
        + w.topics.filter((t) => !w.decades.some((d) => has.has(d + '|' + t))).length;
      const any = w.decades.some((d) => w.topics.some((t) => has.has(d + '|' + t)));
      if (any && (!best || dead < best.dead)) best = { ...w, dead };
      if (best && !best.dead) break;
    }
    // next to nothing left to play: put everything that's left on the wheels
    const w = best || { decades, topics };
    this.lastWheels = { decades: w.decades, topics: w.topics };
    return { decades: w.decades, topics: w.topics, decadeW: null, topicW: null };
  }

  // Spin both wheels: bigger slices come up more often.
  spinWheels(w, combos) {
    const has = new Set(combos.map((x) => x.decade + '|' + x.topic));
    const dw = w.decadeW || w.decades.map(() => 1);
    const tw = w.topicW || w.topics.map(() => 1);
    const cells = [];
    w.decades.forEach((decade, i) => w.topics.forEach((topic, j) => {
      if (has.has(decade + '|' + topic)) cells.push({ decade, topic, w: dw[i] * tw[j] });
    }));
    let r = Math.random() * cells.reduce((s, x) => s + x.w, 0);
    return cells.find((x) => { r -= x.w; return r <= 0; }) || cells[cells.length - 1];
  }

  // ─── silent team vote ──────────────────────────────────────────────────────
  // Everyone not in the seat picks one decade and one category; those slices grow.
  startVote() {
    this.cur.wheels = this.buildWheels(this.availableCombos(), this.voted);
    this.cur.vote = { alloc: {}, locked: [], power: this.crowdPower(), closed: false };
    this.setPhase('vote', dur(this.settings.voteSecs * 1000), () => this.closeVote());
  }

  crowdPower() {
    const past = (this.king?.streak || 0) - this.settings.voteAt; // 0 on the first vote
    if (past >= 2) return 0.75;
    if (past === 1) return 0.6;
    return 0.4;
  }

  // What the King's next right answer is worth: 100 until the vote starts, then 150, 200, 250…
  // It starts over at 100 with each new King.
  kingPays() {
    const past = this.king && this.settings.voteAt > 0 ? this.king.streak - this.settings.voteAt + 1 : 0;
    return POINTS.correct + POINTS.climb * Math.max(0, past);
  }

  voters() {
    if (!this.cur) return [];
    return [...this.players.values()].filter((p) => p.connected && p.pid !== this.cur.a && p.pid !== this.cur.b);
  }

  castVote(pid, alloc) {
    if (this.phase !== 'vote' || !this.cur?.vote) return;
    if (!this.voters().some((p) => p.pid === pid)) return;
    const v = this.cur.vote;
    if (v.locked.includes(pid)) return;
    const on = (i, list) => Number.isInteger(i) && i >= 0 && i < list.length;
    const clean = {};
    if (on(alloc?.d, this.cur.wheels.decades)) clean.d = alloc.d;
    if (on(alloc?.t, this.cur.wheels.topics)) clean.t = alloc.t;
    v.alloc[pid] = clean;
  }

  lockVote(pid) {
    if (this.phase !== 'vote' || !this.cur?.vote) return;
    const v = this.cur.vote;
    if (v.alloc[pid]?.d === undefined || v.alloc[pid]?.t === undefined) return; // one from each wheel
    if (!v.locked.includes(pid)) v.locked.push(pid);
    const voters = this.voters().map((p) => p.pid);
    if (voters.length && voters.every((x) => v.locked.includes(x))) this.closeVote();
  }

  // How big each slice gets. Each team that votes counts for half the crowd.
  tally(side, n) {
    const v = this.cur.vote;
    const counts = ['A', 'B'].map((tid) => {
      const tc = Array(n).fill(0);
      Object.entries(v.alloc).forEach(([pid, al]) => { if (this.p(pid)?.team === tid && al[side] !== undefined) tc[al[side]] += 1; });
      return tc;
    }).filter((tc) => tc.some((x) => x > 0));
    const share = Array(n).fill(0);
    counts.forEach((tc) => {
      const total = tc.reduce((s, x) => s + x, 0);
      tc.forEach((x, i) => { share[i] += x / total / counts.length; });
    });
    const C = counts.length ? v.power : 0;
    return { share, weights: share.map((x) => (1 - C) / n + C * x) };
  }

  closeVote() {
    if (this.phase !== 'vote') return;
    const c = this.cur;
    const w = c.wheels;
    const d = this.tally('d', w.decades.length);
    const t = this.tally('t', w.topics.length);
    w.decadeW = d.weights;
    w.topicW = t.weights;
    c.vote.closed = true;
    // voted slices stay on for the next spin (most votes first, leaving room for new ones)
    const top = (list, share, max) => list.map((x, i) => ({ x, n: share[i] })).filter((e) => e.n > 0).sort((p, q) => q.n - p.n).slice(0, max).map((e) => e.x);
    const held = this.voted || { decades: [], topics: [] };
    const unvoted = (list, share) => (x) => !(share[list.indexOf(x)] > 0);
    this.voted = {
      decades: top(w.decades, d.share, WHEEL.decades - 2), topics: top(w.topics, t.share, WHEEL.topics - 2),
      dropD: held.decades.filter(unvoted(w.decades, d.share)), dropT: held.topics.filter(unvoted(w.topics, t.share)),
    };
    this.waitToSpin(GROW_MS);
  }

  // ─── spin ───────────────────────────────────────────────────────────────────
  // The wheels (or the deck slot machine) sit still on the TV until the host taps Spin.
  waitToSpin(growMs = 0) {
    this.cur.waitFrom = Date.now();
    this.cur.growUntil = Date.now() + dur(growMs);
    this.setPhase('preSpin');
  }

  hostSpin() {
    if (this.phase !== 'preSpin' || this.timers.phase) return;
    const c = this.cur;
    if (Date.now() - c.waitFrom < dur(TAP_GUARD_MS)) return;
    // tapped while the voted slices are still growing: let them finish, then go
    const left = c.growUntil - Date.now();
    if (left > 0) { this.timers.phase = setTimeout(() => this.safe(() => { this.clear('phase'); this.spinNow(); }), left); return; }
    this.spinNow();
  }

  spinNow() {
    const c = this.cur;
    if (c.game === 'faceoff') return this.spinDeck();
    if (c.game === 'huddle') return this.spinHuddle();
    const combo = this.spinWheels(c.wheels, this.availableCombos());
    this.useQuestion(combo.decade, combo.topic);
    this.startSpin();
  }

  startSpin() {
    const c = this.cur;
    c.spin = { id: rid(), game: c.game, decade: c.decade, topic: c.topic };
    if (!c.wheels) c.wheels = { decades: DECADES, topics: TOPICS, decadeW: null, topicW: null };
    this.setPhase('spin', dur(SPIN_MS), () => this.afterSpin());
  }

  afterSpin() {
    const g = this.cur.game;
    if (g === 'trivia' || g === 'huddle') return this.setPhase('ready');
    if (g === 'ovy') return this.setPhase('ovy', dur(OVY_INTRO_MS), () => this.setPhase('ready'));
  }

  // The host has seen the question (or huddle prompt) on the iPad and puts it on the TV.
  showQuestion() {
    if (this.phase !== 'ready') return;
    if (this.cur.game === 'huddle') return this.startHuddle();
    return this.startRead();
  }

  // ─── duel: Spin Trivia and Old vs Young ────────────────────────────────────
  startRead() {
    const c = this.cur;
    c.duel = {
      armId: null, buzzes: {}, answerer: null, buzzRt: null, eliminated: [],
      firstWrong: null, stealMiss: null, steal: false, noBuzz: false, rescue: { A: null, B: null },
    };
    if (this.settings.buzzMode === 'host') return this.setPhase('read');
    const ms = clamp(2500 + c.q.text.length * 45, 3500, 8000);
    this.setPhase('read', dur(ms), () => this.openBuzz());
  }

  openBuzz() {
    if (this.phase !== 'read') return;
    const d = this.cur.duel;
    d.armId = rid();
    d.buzzes = {};
    this.setPhase('buzz', dur(this.settings.buzzSecs * 1000), () => this.noBuzz());
  }

  buzz(pid, armId, rt) {
    if (this.phase !== 'buzz') return;
    const c = this.cur;
    const d = c.duel;
    if (armId !== d.armId || (pid !== c.a && pid !== c.b) || d.buzzes[pid] !== undefined) return;
    d.buzzes[pid] = clamp(Number(rt) || 99999, 40, 120000);
    if (Object.keys(d.buzzes).length >= 2) return this.resolveBuzz();
    if (!this.timers.buzzWin) this.timers.buzzWin = setTimeout(() => this.safe(() => this.resolveBuzz()), BUZZ_WINDOW_MS);
  }

  resolveBuzz() {
    this.clear('buzzWin');
    if (this.phase !== 'buzz') return;
    const d = this.cur.duel;
    const [winner, rt] = Object.entries(d.buzzes).sort((x, y) => x[1] - y[1])[0];
    d.answerer = winner;
    d.buzzRt = rt;
    // answers are spoken; the host taps them. The clock is for pressure only: at zero the
    // host decides (taps what they said, or "out of time").
    this.setPhase('answer', dur(this.settings.answerSecs * 1000), () => {});
  }

  noBuzz() {
    if (this.phase !== 'buzz') return;
    this.cur.duel.noBuzz = true;
    this.startRescue();
  }

  answer(pid, idx, timeout = false) {
    const c = this.cur;
    if (!c?.duel || (this.phase !== 'answer' && this.phase !== 'steal')) return;
    const d = c.duel;
    if (pid !== d.answerer) return;
    const i = timeout ? -1 : Number(idx);
    if (!timeout && (!Number.isInteger(i) || i < 0 || i > 3 || d.eliminated.includes(i))) return;
    const correct = i === c.q.correct;
    const p = this.p(pid);

    if (this.phase === 'answer') {
      if (correct) return this.duelWin(pid, false);
      if (p) {
        p.stats.wrong += 1;
      }
      if (i >= 0) d.eliminated.push(i);
      d.firstWrong = { pid, idx: i, timeout };
      const other = pid === c.a ? c.b : c.a;
      d.answerer = other;
      d.steal = true;
      return this.setPhase('steal', dur(this.settings.stealSecs * 1000), () => {});
    }
    // steal
    if (correct) return this.duelWin(pid, true);
    if (i >= 0) d.eliminated.push(i);
    d.stealMiss = { pid, idx: i, timeout };
    this.startRescue();
  }

  hostAnswer(idx) {
    if ((this.phase === 'answer' || this.phase === 'steal') && this.cur?.duel) this.answer(this.cur.duel.answerer, idx);
  }

  hostTimeUp() {
    if ((this.phase === 'answer' || this.phase === 'steal') && this.cur?.duel) this.answer(this.cur.duel.answerer, -1, true);
  }

  startRescue() {
    this.cur.duel.rescue = { A: null, B: null };
    this.setPhase('rescue', dur(this.settings.rescueSecs * 1000), () => this.finishRescue());
  }

  rescueAnswer(pid, idx) {
    if (this.phase !== 'rescue') return;
    const p = this.p(pid);
    const d = this.cur.duel;
    const i = Number(idx);
    if (!p || d.rescue[p.team] || !Number.isInteger(i) || i < 0 || i > 3 || d.eliminated.includes(i)) return;
    d.rescue[p.team] = { idx: i, by: pid };
    if (d.rescue.A && d.rescue.B) this.finishRescue();
  }

  finishRescue() {
    if (this.phase !== 'rescue') return;
    const c = this.cur;
    const d = c.duel;
    const res = this.newResult('deadball');
    ['A', 'B'].forEach((tid) => {
      if (d.rescue[tid] && d.rescue[tid].idx === c.q.correct) this.award(res, tid, POINTS.rescue, 'Team rescue');
    });
    const rescued = ['A', 'B'].filter((tid) => d.rescue[tid] && d.rescue[tid].idx === c.q.correct);
    res.headline = rescued.length ? (rescued.length === 2 ? 'Both teams rescue it' : `${verb(this.team(rescued[0]).name, 'rescue')} it`) : 'Nobody got it';
    if (CROWN_GAMES.has(c.game)) {
      this.deadBall();
      res.sub = this.king ? `${this.name(this.king.pid)} keeps the crown. The streak stays at ${this.king.streak}.` : 'The throne stays empty.';
    } else {
      res.sub = 'No points for the duel.';
    }
    this.finishTurn(res, 'reveal');
  }

  deadBall() {
    const c = this.cur;
    const challengers = this.king ? [c.b] : [c.a, c.b];
    challengers.forEach((pid) => {
      if (!pid || !this.p(pid)) return;
      if (this.retry.has(pid)) { this.retry.delete(pid); this.toBack(pid); } else this.retry.add(pid);
    });
  }

  duelWin(pid, steal) {
    const c = this.cur;
    const p = this.p(pid);
    const res = this.newResult('duel');
    res.winner = pid;
    res.steal = steal;
    if (p) {
      p.stats.correct += 1;
      if (steal) p.stats.steals += 1;
    }
    const loser = pid === c.a ? c.b : c.a;
    if (c.game === 'ovy') {
      this.award(res, p.team, POINTS.ovy, steal ? 'Steal' : 'Correct');
      res.headline = steal ? `${p.name} steals it` : `${p.name} gets it`;
      res.sub = 'Old vs Young is for points only. The crown does not change.';
    } else {
      const pts = pid === this.king?.pid ? this.kingPays() : POINTS.correct;
      this.award(res, p.team, pts, (steal ? 'Steal' : 'Correct') + (pts > POINTS.correct ? `, ${this.king.streak + 1} in a row` : ''));
      this.applyCrown(res, pid, loser);
    }
    this.finishTurn(res, 'reveal');
  }

  applyCrown(res, winner, loser) {
    const wp = this.p(winner);
    if (!wp) return;
    this.retry.delete(winner);
    this.retry.delete(loser);
    if (!this.king) {
      this.king = { pid: winner, team: wp.team, streak: 1 };
      this.removeFromLineups(winner);
      if (loser) this.toBack(loser);
      wp.stats.bestStreak = Math.max(wp.stats.bestStreak, 1);
      res.crown = 'take';
      res.headline = res.steal ? `${wp.name} steals the empty throne` : `${wp.name} takes the empty throne`;
      res.sub = `${verb(this.team(wp.team).name, 'hold')} the crown now.`;
      return;
    }
    if (winner === this.king.pid) {
      this.king.streak += 1;
      wp.stats.bestStreak = Math.max(wp.stats.bestStreak, this.king.streak);
      if (loser) this.toBack(loser);
      res.crown = 'defend';
      res.headline = res.steal ? `${wp.name} steals it and keeps the crown` : `${wp.name} defends the crown`;
      res.sub = `${this.king.streak} wins in a row.`;
      return;
    }
    // the challenger dethrones the king
    const old = this.king;
    this.removeFromLineups(winner);
    if (this.p(old.pid)) {
      this.removeFromLineups(old.pid);
      this.team(this.p(old.pid).team).lineup.push(old.pid);
    }
    this.king = { pid: winner, team: wp.team, streak: 1 };
    wp.stats.bestStreak = Math.max(wp.stats.bestStreak, 1);
    res.crown = 'new';
    res.headline = `${wp.name} takes the crown`;
    res.sub = old.streak >= 2 ? `${this.name(old.pid)}'s ${old.streak}-win streak is over.` : `${this.name(old.pid)} is off the throne.`;
  }

  newResult(kind) { return { kind, headline: '', sub: '', lines: [], crown: null }; }

  award(res, teamId, pts, label) {
    const t = this.team(teamId);
    if (!t) return;
    const value = pts * this.mult;
    t.score += value;
    res.lines.push({ team: teamId, pts: value, label });
  }

  finishTurn(res, phase) {
    this.clearAll();
    const c = this.cur;
    res.game = c.game;
    this.result = res;
    this.roundDone += 1; // skipped turns don't count
    this.history.push({ round: this.round, turn: this.turn, game: c.game, headline: res.headline });
    this.setPhase(phase);
  }

  // ─── Old vs Young ──────────────────────────────────────────────────────────
  canOvy() {
    return ['A', 'B'].every((tid) => this.members(tid).length > 0) && [...this.players.values()].some((p) => p.birthYear);
  }

  setupOvy() {
    const mode = Math.random() < 0.5 ? 'oldest' : 'youngest';
    const choose = (tid) => {
      const ms = this.members(tid);
      const online = ms.filter((p) => p.connected);
      const pool = (online.length ? online : ms).filter((p) => p.birthYear);
      if (!pool.length) return pick(online.length ? online : ms)?.pid || null;
      const best = mode === 'oldest' ? Math.min(...pool.map((p) => p.birthYear)) : Math.max(...pool.map((p) => p.birthYear));
      return pick(pool.filter((p) => p.birthYear === best)).pid;
    };
    const c = this.cur;
    c.ovyMode = mode;
    c.a = choose('A');
    c.b = choose('B');
    if (!c.a || !c.b) return this.skipTurn('Each team needs at least one player.');
    const decades = mode === 'oldest' ? ['2000s', '2010s', '2020s'] : ["'50s", "'60s", "'70s"];
    const combo = pick(this.availableCombos(decades));
    this.useQuestion(combo.decade, combo.topic);
    this.startSpin();
  }

  // ─── Face-Off ───────────────────────────────────────────────────────────────
  // A slot machine of deck names lands on the one they play. The challenger goes first.
  setupDeckSpin() {
    const decks = bank.activeDecks();
    // a deck only comes back once nearly all of them have been played
    let fresh = decks.filter((d) => !this.usedDecks.includes(d.id));
    if (!fresh.length) {
      this.usedDecks = this.usedDecks.slice(-Math.min(3, decks.length - 1));
      fresh = decks.filter((d) => !this.usedDecks.includes(d.id));
    }
    const deck = pick(fresh.length ? fresh : decks);
    this.usedDecks.push(deck.id);
    this.cur.deckSpin = { id: rid(), deck: deck.id, reel: shuffle([deck.id, ...shuffle(decks.filter((d) => d.id !== deck.id).map((d) => d.id)).slice(0, 11)]) };
  }

  spinDeck() {
    this.setPhase('deck', dur(DECK_SPIN_MS), () => this.setPhase('deckReady'));
  }

  respinDeck() {
    if (this.phase !== 'deckReady') return;
    this.setupDeckSpin();
    this.spinDeck();
  }

  // The deck has landed and the host starts the match.
  startFaceOff() {
    if (!['deck', 'deckReady'].includes(this.phase)) return;
    const c = this.cur;
    const deck = bank.activeDecks().find((d) => d.id === c.deckSpin.deck) || bank.activeDecks()[0];
    const ms = this.settings.faceoffSecs * 1000;
    c.fo = {
      deck: deck.id, deckName: deck.name, items: shuffle(deck.items), idx: 0,
      active: c.b, clocks: { [c.a]: ms, [c.b]: ms }, runningSince: null, passUntil: null,
      counts: { [c.a]: 0, [c.b]: 0 },
    };
    this.setPhase('foReady', dur(FO_READY_MS), () => this.foStart());
  }

  foStart() {
    const f = this.cur.fo;
    f.runningSince = Date.now();
    this.setPhase('faceoff');
    this.timers.foTick = setInterval(() => this.foTick(), 100);
  }

  foRemaining(pid) {
    const f = this.cur?.fo;
    if (!f) return 0;
    if (pid === f.active && f.runningSince) return f.clocks[pid] - (Date.now() - f.runningSince) * SPEED;
    return f.clocks[pid];
  }

  foTick() {
    if (this.phase !== 'faceoff') return;
    const f = this.cur.fo;
    if (this.foRemaining(f.active) <= 0) {
      this.safe(() => this.foEnd(f.active));
      return;
    }
    if (f.passUntil && Date.now() >= f.passUntil) {
      f.passUntil = null;
      f.idx += 1;
      if (f.idx >= f.items.length) this.safe(() => this.foOutOfPictures());
      this.changed();
    }
  }

  // Every picture has been used and both clocks still have time: more time left wins.
  foOutOfPictures() {
    const c = this.cur;
    const f = c.fo;
    const left = { [c.a]: this.foRemaining(c.a), [c.b]: this.foRemaining(c.b) };
    if (left[f.active] <= 0) return this.foEnd(f.active);
    f.clocks = left;
    // a dead heat goes to the King if one is playing, otherwise to a coin flip
    const winner = left[c.a] !== left[c.b] ? (left[c.a] > left[c.b] ? c.a : c.b)
      : [c.a, c.b].includes(this.king?.pid) ? this.king.pid : pick([c.a, c.b]);
    this.foEnd(winner === c.a ? c.b : c.a, true);
  }

  foCorrect() {
    if (this.phase !== 'faceoff') return;
    const c = this.cur;
    const f = c.fo;
    if (f.passUntil) return;
    const now = Date.now();
    f.clocks[f.active] -= (now - f.runningSince) * SPEED;
    f.counts[f.active] += 1;
    f.idx += 1;
    if (f.idx >= f.items.length) {
      f.runningSince = null;
      return this.foOutOfPictures();
    }
    f.runningSince = now;
    f.active = f.active === c.a ? c.b : c.a;
  }

  foPass() {
    if (this.phase !== 'faceoff') return;
    const f = this.cur.fo;
    if (f.passUntil) return;
    f.passUntil = Date.now() + dur(PASS_MS);
  }

  foEnd(loser, outOfPictures = false) {
    if (this.phase !== 'faceoff') return;
    this.clear('foTick');
    const c = this.cur;
    const f = c.fo;
    if (!outOfPictures) f.clocks[loser] = 0;
    f.idx = Math.min(f.idx, f.items.length - 1);
    f.runningSince = null;
    f.passUntil = null;
    const winner = loser === c.a ? c.b : c.a;
    const wp = this.p(winner);
    const res = this.newResult('faceoff');
    res.winner = winner;
    if (wp) {
      wp.stats.faceoffWins += 1;
      this.award(res, wp.team, POINTS.faceoff, 'Face-Off win');
      this.applyCrown(res, winner, loser);
      const secs = (pid) => (Math.max(0, f.clocks[pid]) / 1000).toFixed(1);
      res.sub = (outOfPictures
        ? `Out of pictures! ${this.name(winner)} had ${secs(winner)}s left, ${this.name(loser)} had ${secs(loser)}s. `
        : `${this.name(loser)} ran out of time. `) + res.sub;
    }
    this.finishTurn(res, 'result');
  }

  // ─── Team Huddle ────────────────────────────────────────────────────────────
  huddlePool() {
    const all = bank.activeHuddle();
    const pool = all.filter((h) => !this.usedH.has(h.id));
    if (pool.length) return pool;
    this.usedH.clear();
    return all;
  }

  setupHuddle() {
    this.cur.wheels = this.buildWheels(this.huddlePool().map((h) => ({ decade: h.d, topic: h.t })));
    this.waitToSpin();
  }

  spinHuddle() {
    const c = this.cur;
    const pool = this.huddlePool();
    const combo = this.spinWheels(c.wheels, pool.map((h) => ({ decade: h.d, topic: h.t })));
    const h = pick(pool.filter((x) => x.d === combo.decade && x.t === combo.topic));
    this.usedH.add(h.id);
    c.decade = h.d;
    c.topic = h.t;
    c.huddle = { prompt: h.prompt, answers: h.answers, secs: h.secs || this.settings.huddleSecs, lists: { A: [], B: [] } };
    this.startSpin();
  }

  startHuddle() {
    const h = this.cur.huddle;
    this.setPhase('huddle', dur(h.secs * 1000), () => this.endHuddle());
  }

  huddleAdd(pid, text) {
    if (this.phase !== 'huddle') return;
    const p = this.p(pid);
    if (!p) return;
    const clean = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    const key = keyOf(clean);
    if (!key) return;
    const h = this.cur.huddle;
    const list = h.lists[p.team];
    if (list.length >= 80 || list.some((e) => e.key === key)) return;
    const match = findAnswer(h.answers, clean);
    list.push({ id: rid(), text: clean, key, by: p.name, struck: false, match, accepted: false });
  }

  huddleToggle(pid, entryId) {
    if (this.phase !== 'huddle') return;
    const p = this.p(pid);
    if (!p) return;
    const e = this.cur.huddle.lists[p.team].find((x) => x.id === entryId);
    if (e) e.struck = !e.struck;
  }

  endHuddle() {
    if (this.phase !== 'huddle') return;
    this.setPhase('huddleReview');
  }

  hostHuddleAccept(teamId, entryId) {
    if (this.phase !== 'huddleReview') return;
    const list = this.cur.huddle.lists[teamId];
    const e = list && list.find((x) => x.id === entryId);
    if (e && !e.struck && e.match < 0) e.accepted = !e.accepted;
  }

  huddleReveal() {
    if (this.phase !== 'huddleReview') return;
    const h = this.cur.huddle;
    const res = this.newResult('huddle');
    const got = {};
    ['A', 'B'].forEach((tid) => {
      const live = h.lists[tid].filter((e) => !e.struck);
      const matched = new Set(live.filter((e) => e.match >= 0).map((e) => e.match));
      const extras = live.filter((e) => e.match < 0 && e.accepted).map((e) => e.text);
      got[tid] = { matched, extras, count: matched.size + extras.length };
      if (got[tid].count) this.award(res, tid, POINTS.huddleItem * got[tid].count, `${got[tid].count} correct`);
    });
    res.board = h.answers.map((ans, i) => ({ text: ans.a, A: got.A.matched.has(i), B: got.B.matched.has(i) }));
    res.extras = { A: got.A.extras, B: got.B.extras };
    res.counts = { A: got.A.count, B: got.B.count };
    const [a, b] = [got.A.count, got.B.count];
    res.headline = a === b ? `Tied at ${a}` : `${verb(this.team(a > b ? 'A' : 'B').name, 'win')} the huddle`;
    res.sub = `${this.team('A').name} ${a} · ${this.team('B').name} ${b}. The crown does not change.`;
    this.finishTurn(res, 'huddleReveal');
  }

  // ─── host controls ─────────────────────────────────────────────────────────
  hostNext() {
    switch (this.phase) {
      case 'read': return this.openBuzz();
      case 'buzz': return this.noBuzz();
      case 'vote': return this.closeVote();
      case 'preSpin': return this.hostSpin();
      case 'deck': case 'deckReady': return this.startFaceOff();
      case 'spin': return this.afterSpin();
      case 'ovy': return this.setPhase('ready');
      case 'ready': return this.showQuestion();
      case 'foReady': return this.foStart();
      case 'rescue': return this.finishRescue();
      case 'huddle': return this.endHuddle();
      case 'huddleReview': return this.huddleReveal();
      case 'reveal': case 'result': case 'huddleReveal': return this.nextTurn();
      case 'standings': return this.nextRound();
      case 'roundIntro': return this.startRound();
      default: return undefined;
    }
  }

  voidQuestion() {
    const c = this.cur;
    if (!c?.q || !['ready', 'read', 'buzz', 'answer', 'steal', 'rescue'].includes(this.phase)) return;
    this.clear('buzzWin');
    this.useQuestion(c.decade, c.topic);
    if (this.phase === 'ready') return;
    this.startRead();
  }

  swapChallenger() {
    const c = this.cur;
    if (!c || !CROWN_GAMES.has(c.game) || !this.king) return;
    if (!['vote', 'preSpin', 'spin', 'ready', 'read', 'deck', 'deckReady'].includes(this.phase)) return;
    const teamId = this.other(this.king.team);
    const t = this.team(teamId);
    if (t.lineup.filter((x) => this.p(x)).length < 2) return;
    this.retry.delete(c.b);
    this.toBack(c.b);
    c.b = this.onDeck(teamId);
    if (this.phase === 'read') this.startRead();
  }

  adjust(teamId, delta) {
    const t = this.team(teamId);
    const d = Number(delta);
    if (t && Number.isFinite(d)) t.score += Math.round(d);
  }

  finale() {
    this.clearAll();
    this.setPhase('finale');
  }

  backToLobby() {
    this.resetPlay();
  }

  // ─── views ──────────────────────────────────────────────────────────────────
  personInfo(pid) {
    const p = this.p(pid);
    if (!p) return null;
    return { pid, name: p.name, team: p.team, connected: p.connected };
  }

  awards() {
    const ps = [...this.players.values()];
    const best = (key, label, fmt) => {
      const top = ps.filter((p) => p.stats[key] > 0).sort((a, b) => b.stats[key] - a.stats[key])[0];
      return top ? { label, name: top.name, team: top.team, value: fmt(top.stats[key]) } : null;
    };
    return [
      best('bestStreak', 'Longest streak', (v) => `${v} in a row`),
      best('correct', 'Most correct', (v) => `${v} right`),
      best('steals', 'Best thief', (v) => `${v} ${v === 1 ? 'steal' : 'steals'}`),
      best('faceoffWins', 'Face-Off champ', (v) => `${v} ${v === 1 ? 'win' : 'wins'}`),
    ].filter(Boolean);
  }

  view(role, pid) {
    const now = Date.now();
    const c = this.cur;
    const isHost = role === 'host';
    const showAnswer = isHost || ['reveal'].includes(this.phase);
    const teams = this.teams.map((t) => ({
      id: t.id, name: t.name, color: t.color, score: t.score,
      lineup: t.lineup.filter((x) => this.p(x)).map((x) => this.personInfo(x)),
      members: this.members(t.id).map((p) => ({ ...this.personInfo(p.pid), ...(isHost ? { birthYear: p.birthYear } : {}) })),
    }));
    const v = {
      phase: this.phase, round: this.round, turn: this.turn, mult: this.mult, practice: this.practice || null,
      roundCount: ROUND_PLAN.length, roundEndsAt: this.roundEndsAt,
      roundName: this.plan?.name || null, roundRules: typeof this.plan?.rules === 'function' ? this.plan.rules(this.settings) : this.plan?.rules || [],
      nextRoundName: ROUND_PLAN[this.round]?.name || null,
      canEndRound: this.canEndRound(),
      // rounds that run on a count: which turn this is, out of how many
      roundCounter: this.plan?.count ? {
        unit: this.plan.unit, target: this.roundTarget || this.settings[this.plan.count],
        num: this.roundTarget ? Math.max(1, this.roundDone + (BETWEEN_TURNS.includes(this.phase) && this.result?.kind !== 'skip' ? 0 : 1)) : null,
        done: this.roundDone,
      } : null,
      serverNow: now, deadline: this.deadline,
      settings: { ...this.settings },
      teams,
      king: this.king ? { ...this.personInfo(this.king.pid), streak: this.king.streak } : null,
      kingPays: this.king && (this.plan?.games[0] === 'trivia' || this.practice === 'trivia') ? this.kingPays() * this.mult : null,
      result: this.result,
      awards: this.phase === 'finale' ? this.awards() : null,
      cur: null,
    };

    if (c) {
      const cv = {
        id: c.id, game: c.game, label: GAME_LABEL[c.game], decade: c.decade, topic: c.topic,
        a: this.personInfo(c.a), b: this.personInfo(c.b), spin: c.spin || null, ovyMode: c.ovyMode || null,
        isCrownGame: CROWN_GAMES.has(c.game), kingAtStart: c.kingAtStart ? this.personInfo(c.kingAtStart.pid) : null,
      };
      const qPhases = ['read', 'buzz', 'answer', 'steal', 'rescue', 'reveal'];
      if (c.q && (qPhases.includes(this.phase) || (isHost && ['spin', 'ovy', 'ready'].includes(this.phase)))) {
        cv.q = { text: c.q.text, options: c.q.options, decade: c.q.decade, topic: c.q.topic };
        if (showAnswer) { cv.q.correct = c.q.correct; cv.q.fact = c.q.fact; }
      }
      if (c.duel) {
        const d = c.duel;
        cv.duel = {
          answerer: d.answerer, buzzRt: d.buzzRt, eliminated: d.eliminated, steal: d.steal, noBuzz: d.noBuzz,
          firstWrong: d.firstWrong, stealMiss: d.stealMiss, buzzed: Object.keys(d.buzzes),
          rescueLocked: { A: !!d.rescue.A, B: !!d.rescue.B },
          rescue: showAnswer || this.phase === 'reveal' ? d.rescue : null,
        };
      }
      if (c.vote) {
        const vt = c.vote;
        const voters = this.voters();
        cv.vote = { power: vt.power, closed: vt.closed, lockedCount: { A: 0, B: 0 }, voterCount: { A: 0, B: 0 } };
        voters.forEach((p) => {
          cv.vote.voterCount[p.team] += 1;
          if (vt.locked.includes(p.pid)) cv.vote.lockedCount[p.team] += 1;
        });
      }
      if (c.wheels) cv.wheels = c.wheels;
      if (c.deckSpin) {
        const info = (id) => { const d = bank.findDeck(id) || { name: 'Pictures', icon: null }; return { id, name: d.name, icon: d.icon || null }; };
        cv.deckSpin = { id: c.deckSpin.id, items: c.deckSpin.reel.map(info), idx: this.phase === 'preSpin' ? null : c.deckSpin.reel.indexOf(c.deckSpin.deck) };
      }
      if (c.fo) {
        const f = c.fo;
        const item = f.items[f.idx % f.items.length];
        const upNext = f.items[f.idx + 1] || null;
        cv.fo = {
          deckName: f.deckName, emoji: item.e || null, img: item.img || null, text: item.text || null,
          nextImg: upNext?.img || null, num: f.idx + 1, total: f.items.length, active: f.active, counts: f.counts,
          clocks: { [c.a]: Math.max(0, this.foRemaining(c.a)), [c.b]: Math.max(0, this.foRemaining(c.b)) },
          running: this.phase === 'faceoff', passing: !!f.passUntil, speed: SPEED,
          name: isHost || f.passUntil || this.phase === 'result' ? item.n : null,
          alias: isHost ? item.alias || [] : null,
          next: isHost ? upNext?.n || null : null,
        };
      }
      if (c.huddle) {
        const h = c.huddle;
        const hidden = !isHost && (this.phase === 'spin' || this.phase === 'ready');
        cv.huddle = {
          prompt: hidden ? null : h.prompt, total: h.answers.length, secs: h.secs,
          counts: { A: h.lists.A.filter((e) => !e.struck).length, B: h.lists.B.filter((e) => !e.struck).length },
        };
        if (isHost) cv.huddle.lists = h.lists;
      }
      v.cur = cv;
    }

    if (isHost) {
      v.players = [...this.players.values()].map((p) => ({
        pid: p.pid, name: p.name, team: p.team, connected: p.connected, birthYear: p.birthYear,
      }));
    }

    if (role === 'player' && pid) v.me = this.meView(pid);
    return v;
  }

  meView(pid) {
    const p = this.p(pid);
    if (!p) return { joined: false };
    const c = this.cur;
    const me = { joined: true, pid, name: p.name, team: p.team, birthYear: p.birthYear };
    me.isKing = this.king?.pid === pid;
    const lineup = this.team(p.team).lineup.filter((x) => this.p(x) && x !== this.king?.pid);
    me.linePos = lineup.indexOf(pid) + 1;
    me.onDeck = this.phase !== 'lobby' && !me.isKing && this.onDeck(p.team) === pid;
    if (!c) return me;
    me.inSeat = c.a === pid || c.b === pid;
    me.seatRole = !me.inSeat ? null : (c.kingAtStart && c.kingAtStart.pid === pid ? 'king' : 'challenger');
    if (c.duel) {
      const d = c.duel;
      me.canBuzz = this.phase === 'buzz' && me.inSeat && d.buzzes[pid] === undefined;
      me.buzzed = d.buzzes[pid] !== undefined;
      me.armId = this.phase === 'buzz' && me.inSeat ? d.armId : null;
      me.mustAnswer = (this.phase === 'answer' || this.phase === 'steal') && d.answerer === pid;
      me.teamRescue = d.rescue ? d.rescue[p.team] : null;
    }
    if (c.vote) {
      me.voteEligible = this.phase === 'vote' && !me.inSeat && p.connected;
      me.myAlloc = c.vote.alloc[pid] || {};
      me.voteLocked = c.vote.locked.includes(pid);
    }
    if (c.fo) me.foActive = c.fo.active === pid;
    if (c.huddle) {
      me.huddleList = c.huddle.lists[p.team].map((e) => ({ id: e.id, text: e.text, by: e.by, struck: e.struck }));
    }
    return me;
  }
}

function freshStats() {
  return { correct: 0, wrong: 0, steals: 0, bestStreak: 0, faceoffWins: 0 };
}

module.exports = { Game, DECADES, TOPICS, GAME_LABEL, POINTS, ROUND_PLAN };
