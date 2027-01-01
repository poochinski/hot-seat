// Sounds for the TV. Everything except three short clips is made here with Web Audio.
// Browsers only allow audio after a click, so the TV page asks for one click at the start.
// level: 2 = effects and music, 1 = effects only, 0 = off.
let ctx = null;
let out = null; // effects
let bedOut = null; // music under the game, kept well below the effects
let echo = null;
let noiseBuf = null;
let clapBuf = null;
const clips = {};
let level = 2;
const MASTER = 0.9;
const BED = 0.42;

// Builds the mixer on any audio context (the tests use an offline one).
export function setup(c) {
  ctx = c;
  const squash = c.createDynamicsCompressor();
  squash.threshold.value = -14;
  squash.ratio.value = 5;
  squash.attack.value = 0.003;
  squash.release.value = 0.2;
  const master = c.createGain();
  master.gain.value = MASTER;
  master.connect(squash).connect(c.destination);
  out = c.createGain();
  out.connect(master);
  bedOut = c.createGain();
  bedOut.gain.value = BED;
  bedOut.connect(master);
  // a short room, so things don't sound like a phone beep
  const room = c.createBuffer(2, c.sampleRate * 1.3, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = room.getChannelData(ch);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2;
  }
  echo = c.createConvolver();
  echo.buffer = room;
  const wet = c.createGain();
  wet.gain.value = 0.32;
  echo.connect(wet).connect(master);
  noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const n = noiseBuf.getChannelData(0);
  for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
  // an audience: about 1,300 single claps scattered over four seconds
  clapBuf = c.createBuffer(2, c.sampleRate * 4, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = clapBuf.getChannelData(ch);
    for (let k = 0; k < 1300; k++) {
      const at = Math.floor(Math.random() * (d.length - 1200));
      const size = 0.1 + Math.random() * 0.25;
      const len = 260 + Math.random() * 620;
      for (let i = 0; i < len; i++) d[at + i] += (Math.random() * 2 - 1) * size * Math.exp(-5 * (i / len));
    }
  }
}

export function unlockAudio() {
  try {
    if (!ctx) setup(new (window.AudioContext || window.webkitAudioContext)());
    ctx.resume();
    ['buzz', 'correct', 'wrong'].forEach((n) => {
      if (clips[n]) return;
      fetch(`/sounds/${n}.mp3`).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).then((b) => { clips[n] = b; }).catch(() => {});
    });
  } catch { /* no audio on this screen */ }
}

export function setLevel(n) {
  level = n;
  if (!ctx) return;
  if (n < 2) stopBed(0.15);
}

// ─── building blocks ─────────────────────────────────────────────────────────
const at = (d = 0) => ctx.currentTime + 0.015 + d;
let boost = 1; // evens out how loud each effect is, so small ones carry across a noisy room
const BOOST = { join: 3.2, pop: 5, skip: 4, beep: 4, tick: 6, tickHot: 5, open: 2.6, rescue: 3.4, steal: 2.4, pass: 3.2, voteOpen: 2, question: 1.8, hit: 1.8, womp: 1.7, horn: 2.3, go: 2.4, bonus: 1.6, rescued: 1.4, swell: 1.5, buzzIn: 2, wrong: 1.6 };

function tone({ t = 0, f, to, len = 0.2, type = 'sine', gain = 0.2, attack = 0.004, wet = 0, cut, dest }) {
  const s = at(t);
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, s);
  if (to) o.frequency.exponentialRampToValueAtTime(to, s + len);
  g.gain.setValueAtTime(0.0001, s);
  g.gain.exponentialRampToValueAtTime(gain * (dest ? 1 : boost), s + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, s + Math.max(len, attack + 0.02));
  let end = o.connect(g);
  if (cut) {
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cut, s);
    lp.frequency.exponentialRampToValueAtTime(Math.max(200, cut / 3), s + len);
    end = g.connect(lp);
  }
  end.connect(dest || out);
  if (wet) { const w = ctx.createGain(); w.gain.value = wet; end.connect(w).connect(echo); }
  o.start(s);
  o.stop(s + Math.max(len, attack + 0.02) + 0.03);
}

function noise({ t = 0, len = 0.2, gain = 0.2, f = 1500, to, q = 0.8, kind = 'bandpass', attack = 0.003, dest }) {
  const s = at(t);
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  const b = ctx.createBiquadFilter();
  b.type = kind;
  b.Q.value = q;
  b.frequency.setValueAtTime(f, s);
  if (to) b.frequency.exponentialRampToValueAtTime(to, s + len);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, s);
  g.gain.exponentialRampToValueAtTime(gain * (dest ? 1 : boost), s + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, s + Math.max(len, attack + 0.02));
  src.connect(b).connect(g).connect(dest || out);
  src.start(s, Math.random());
  src.stop(s + Math.max(len, attack + 0.02) + 0.03);
}

// a brassy stab: detuned saws with the brightness closing down
function brass(t, notes, len, gain = 0.075) {
  notes.forEach((f) => [-1.006, 1.006].forEach((d) => tone({ t, f: f * Math.abs(d) ** Math.sign(d), len, type: 'sawtooth', gain, attack: 0.018, cut: 3400, wet: 0.5 })));
}
const bell = (t, f, gain = 0.15, len = 0.7) => { tone({ t, f, len, gain, wet: 0.5 }); tone({ t, f: f * 2.76, len: len * 0.35, gain: gain * 0.3, wet: 0.3 }); };
const drum = (t, gain = 0.5) => { tone({ t, f: 130, to: 46, len: 0.28, gain }); noise({ t, len: 0.05, gain: gain * 0.3, f: 900 }); };
const snare = (t, gain = 0.2) => noise({ t, len: 0.11, gain, f: 2300, q: 0.5 });
const crash = (t, gain = 0.16, len = 1.4) => noise({ t, len, gain, f: 6500, kind: 'highpass', q: 0.4 });

function applause(t, len = 2.6, gain = 0.5) {
  const s = at(t);
  const src = ctx.createBufferSource();
  src.buffer = clapBuf;
  const b = ctx.createBiquadFilter();
  b.type = 'bandpass';
  b.frequency.value = 1700;
  b.Q.value = 0.45;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, s);
  g.gain.exponentialRampToValueAtTime(gain, s + 0.28);
  g.gain.setValueAtTime(gain, s + len * 0.5);
  g.gain.exponentialRampToValueAtTime(0.0001, s + len);
  src.connect(b).connect(g).connect(out);
  src.start(s, Math.random() * 0.3, Math.min(3.6, len) + 0.05);
}

function clip(name, gain = 0.7, len = 1.3) {
  const b = clips[name];
  if (!b) return false;
  const src = ctx.createBufferSource();
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, at());
  g.gain.setValueAtTime(gain, at(len * 0.6));
  g.gain.linearRampToValueAtTime(0.0001, at(len)); // the clips have long tails
  src.buffer = b;
  src.connect(g).connect(out);
  src.start(at(), 0, len + 0.05);
  return true;
}

// ─── the sounds ──────────────────────────────────────────────────────────────
const C = 261.63, D = 293.66, E = 329.63, F = 349.23, G = 392, A = 440, B = 493.88;

const FX = {
  // someone joined in the lobby
  join: () => { tone({ f: 520, to: 880, len: 0.11, gain: 0.17, type: 'triangle' }); bell(0.08, 1320, 0.07, 0.35); },
  // the game begins, and each round's title card
  showOpen: () => {
    [0, 0.14, 0.28].forEach((t) => { brass(t, [C, E, G], 0.13); snare(t, 0.14); });
    brass(0.44, [F, A, C * 2], 0.32); drum(0.44, 0.45);
    brass(0.8, [G, B, D * 2, G * 2], 1.25, 0.08); drum(0.8, 0.6); crash(0.8, 0.17); applause(0.9, 3, 0.45);
  },
  round: () => {
    for (let i = 0; i < 12; i++) snare(i * 0.045, 0.03 + i * 0.011);
    brass(0.56, [C, G, C * 2, E * 2], 0.9, 0.08); drum(0.56, 0.6); crash(0.56, 0.15);
  },
  // two players step up, the wheels are waiting
  stepUp: () => { brass(0, [D, A], 0.12, 0.06); brass(0.15, [G, D * 2], 0.34, 0.06); drum(0.15, 0.35); },
  // votes are in: the slices swell (matches the wheel animation)
  swell: () => { tone({ t: 0.35, f: 180, to: 760, len: 1.1, type: 'sawtooth', gain: 0.07, attack: 0.5, cut: 2200, wet: 0.5 }); noise({ t: 0.35, len: 1.1, gain: 0.08, f: 500, to: 4200, attack: 0.7 }); bell(1.42, 1047, 0.13); bell(1.5, 1319, 0.11); },
  // a clicker wheel slowing down, then a ding as each wheel lands
  wheels: (first = 3400, last = 4200) => {
    noise({ len: 0.45, gain: 0.11, f: 400, to: 2600, attack: 0.1 });
    let t = 0.06;
    let gap = 0.036;
    while (t < last / 1000 - 0.03) {
      const near = t / (last / 1000);
      noise({ t, len: 0.018, gain: 0.3, f: 2600 - near * 700, q: 2.2 });
      tone({ t, f: 950 - near * 260, len: 0.022, gain: 0.09, type: 'square' });
      t += gap;
      gap *= 1.062;
    }
    bell(first / 1000, 988, 0.15, 0.6);
    bell(last / 1000 + 0.05, 1319, 0.17, 0.9); bell(last / 1000 + 0.05, 1661, 0.11, 0.9);
  },
  // the deck slot machine: reel chatter, a clunk, a little jackpot
  slot: (ms = 3800) => {
    tone({ f: 190, to: 90, len: 0.16, gain: 0.3, type: 'triangle' }); noise({ len: 0.08, gain: 0.2, f: 1200 });
    let t = 0.14;
    let gap = 0.05;
    let i = 0;
    while (t < ms / 1000 - 0.08) {
      tone({ t, f: [660, 784, 880][i % 3], len: 0.03, gain: 0.075, type: 'square' });
      noise({ t, len: 0.014, gain: 0.13, f: 3000, q: 2 });
      t += gap; gap *= 1.05; i += 1;
    }
    const e = ms / 1000;
    drum(e, 0.55); noise({ t: e, len: 0.09, gain: 0.24, f: 1400 });
    [E, G, C * 2, E * 2, G * 2].forEach((f, k) => bell(e + 0.1 + k * 0.075, f * 2, 0.11, 0.5));
  },
  // the question appears
  question: () => { noise({ len: 0.3, gain: 0.14, f: 700, to: 5200, attack: 0.12 }); bell(0.22, 1175, 0.14, 0.9); },
  // buzzers are open
  open: () => { tone({ f: 880, len: 0.09, gain: 0.15, type: 'square', cut: 4000 }); tone({ t: 0.1, f: 1320, len: 0.16, gain: 0.15, type: 'square', cut: 4000 }); },
  buzzIn: () => { if (!clip('buzz', 0.7)) { tone({ f: 660, len: 0.3, gain: 0.22, type: 'square', cut: 2600 }); tone({ f: 830, len: 0.3, gain: 0.16, type: 'square', cut: 2600 }); } },
  wrong: () => { if (!clip('wrong', 0.7)) { tone({ f: 118, len: 0.65, gain: 0.3, type: 'sawtooth', cut: 1500, attack: 0.01 }); tone({ f: 125, len: 0.65, gain: 0.25, type: 'sawtooth', cut: 1500, attack: 0.01 }); } },
  steal: () => { [0.95, 1.11, 1.27].forEach((t, i) => tone({ t, f: [587, 698, 880][i], len: 0.12, gain: 0.15, type: 'square', cut: 3000, wet: 0.3 })); },
  rescue: () => { [0.95, 1.09, 1.23, 1.37].forEach((t, i) => tone({ t, f: i % 2 ? 988 : 740, len: 0.11, gain: 0.14, type: 'triangle', wet: 0.3 })); },
  correct: () => {
    if (!clip('correct', 0.65)) [0, 0.11, 0.22].forEach((t) => bell(t, 1568, 0.2, 0.5));
    brass(0.16, [C, E, G, C * 2], 0.5, 0.055); applause(0.25, 2.3, 0.42);
  },
  // nobody got it: a sad little trombone
  womp: () => { [[0, 233, 220], [0.32, 220, 208], [0.64, 208, 196], [0.96, 196, 156]].forEach(([t, f, to], i) => tone({ t, f, to, len: i === 3 ? 0.85 : 0.27, type: 'sawtooth', gain: 0.17, attack: 0.03, cut: 1300, wet: 0.35 })); },
  // a new King takes the throne
  crown: () => { [[0.95, [G, B, D * 2]], [1.1, [G, B, D * 2]], [1.25, [C * 2, E * 2, G * 2]]].forEach(([t, n], i) => brass(t, n, i === 2 ? 0.85 : 0.13, 0.065)); drum(1.25, 0.5); crash(1.25, 0.1, 1); },
  // the King wins a raised-stakes question
  bonus: () => { [C, E, G, C * 2, E * 2, G * 2, C * 4].forEach((f, i) => bell(0.75 + i * 0.06, f * 2, 0.1, 0.45)); },
  rescued: () => { [E, G, C * 2].forEach((f, i) => bell(0.05 + i * 0.1, f * 2, 0.15, 0.6)); applause(0.25, 1.7, 0.3); },
  skip: () => { tone({ f: 620, to: 190, len: 0.3, gain: 0.14, type: 'triangle' }); },
  voteOpen: () => { [[0, 220], [0.17, 261.6], [0.34, 311.1], [0.6, 293.7]].forEach(([t, f]) => tone({ t, f, len: 0.16, gain: 0.19, type: 'triangle', wet: 0.5 })); },
  pop: () => { tone({ f: 420, to: 920, len: 0.07, gain: 0.16 }); },
  huddleGo: () => { [0, 0.16, 0.32].forEach((t) => tone({ t, f: 587, len: 0.1, gain: 0.15, type: 'square', cut: 3000 })); tone({ t: 0.48, f: 1175, len: 0.42, gain: 0.17, type: 'square', cut: 3600, wet: 0.4 }); drum(0.48, 0.45); },
  // time's up on a team list, or a clock hits zero
  horn: () => { [196, 247, 294].forEach((f) => tone({ f, len: 0.95, gain: 0.13, type: 'sawtooth', attack: 0.012, cut: 2400, wet: 0.4 })); tone({ f: 98, len: 0.95, gain: 0.2, type: 'sawtooth', cut: 900, attack: 0.012 }); },
  board: (n = 12) => {
    const k = Math.min(18, Math.max(4, n));
    for (let i = 0; i < k; i++) tone({ t: i * 0.07, f: 520 * 2 ** ((i % 12) / 12), to: 700 * 2 ** ((i % 12) / 12), len: 0.06, gain: 0.11, type: 'triangle' });
    const e = k * 0.07 + 0.12;
    brass(e, [C, E, G, C * 2], 0.7, 0.07); drum(e, 0.5); applause(e + 0.08, 2.3, 0.4);
  },
  beep: () => { tone({ f: 660, len: 0.15, gain: 0.2, type: 'square', cut: 2600 }); },
  go: () => { tone({ f: 1320, len: 0.42, gain: 0.2, type: 'square', cut: 3600, wet: 0.4 }); },
  // Face-Off: got one, and passed on one
  hit: () => { bell(0, 1319, 0.19, 0.35); bell(0.07, 1760, 0.16, 0.45); },
  pass: () => { tone({ f: 330, to: 208, len: 0.24, gain: 0.19, type: 'square', cut: 1600 }); },
  matchWin: () => { [[0.75, [C, E, G], 0.13], [0.9, [C, E, G], 0.13], [1.05, [F, A, C * 2], 0.24], [1.34, [G, C * 2, E * 2], 0.95]].forEach(([t, n, l]) => brass(t, n, l, 0.07)); drum(1.34, 0.55); crash(1.34, 0.12, 1.1); applause(1.3, 2.7, 0.45); },
  scores: () => { brass(0, [C, E, G], 0.16, 0.07); brass(0.2, [F, A, C * 2], 0.16, 0.07); brass(0.4, [G, B, D * 2], 0.7, 0.075); drum(0.4, 0.5); crash(0.4, 0.12, 1.1); applause(0.45, 2.8, 0.42); },
  finale: () => {
    [[0, [C, E, G], 0.15], [0.17, [C, E, G], 0.15], [0.34, [C, E, G], 0.15], [0.52, [F, A, C * 2], 0.34], [0.9, [G, B, D * 2], 0.34], [1.3, [C, G, C * 2, E * 2, G * 2], 1.9]].forEach(([t, n, l]) => brass(t, n, l, 0.075));
    [0, 0.17, 0.34, 0.52, 0.9].forEach((t) => drum(t, 0.4)); drum(1.3, 0.7); crash(1.3, 0.2, 2);
    for (let i = 0; i < 14; i++) bell(1.45 + i * 0.1, [C, E, G, B, D * 2][i % 5] * (i % 2 ? 4 : 2), 0.06, 0.5);
    applause(1.2, 3.6, 0.6);
  },
  tick: () => { tone({ f: 1150, len: 0.04, gain: 0.13, type: 'square', cut: 3000 }); },
  tickHot: () => { tone({ f: 1500, len: 0.06, gain: 0.2, type: 'square', cut: 4000 }); tone({ f: 750, len: 0.06, gain: 0.12 }); },
};
export const SOUND_NAMES = Object.keys(FX);

const log = typeof window !== 'undefined' ? (window.__sounds = []) : []; // a short history, handy for testing
export function play(name, ...args) {
  if (!ctx || level < 1 || !FX[name]) return;
  log.push(name);
  if (log.length > 200) log.shift();
  boost = BOOST[name] || 1;
  try { FX[name](...args); } catch (e) { console.error('[sound]', name, e); }
  boost = 1;
}

// ─── music under the game ────────────────────────────────────────────────────
// Short original loops, played a step (a sixteenth) at a time.
const pluck = (t, f, gain = 0.3, len = 0.16, type = 'triangle') => tone({ t, f, len, gain, type, cut: 2200, dest: bedGain });
const kick = (t, gain = 0.5) => tone({ t, f: 120, to: 44, len: 0.16, gain, dest: bedGain });
const hat = (t, gain = 0.09) => noise({ t, len: 0.035, gain, f: 7500, kind: 'highpass', dest: bedGain });
const snap = (t, gain = 0.3) => noise({ t, len: 0.045, gain, f: 2100, q: 3.5, dest: bedGain });
const N = (semis) => 110 * 2 ** (semis / 12); // from A2

const BEDS = {
  // tick-tock while someone is answering
  answer: { bpm: 120, step: (i, t) => { if (i % 8 === 0) { pluck(t, N(12), 0.3, 0.07, 'square'); kick(t, 0.28); } if (i % 8 === 4) pluck(t, N(7), 0.26, 0.07, 'square'); } },
  // sneaky tiptoe music for the silent vote
  vote: { bpm: 92, step: (i, t) => {
    const line = [0, , , 3, , , 6, , 5, , , 3, , , -1, , 0, , , 3, , , 7, , 8, , 7, , 6, , 5, ];
    const n = line[i % 32];
    if (n !== undefined) pluck(t, N(n), 0.42, 0.15);
    if (i % 8 === 4) snap(t);
    if (i % 32 === 28) pluck(t, N(24), 0.13, 0.1);
  } },
  // busy, bouncy beat while the teams make their lists
  huddle: { bpm: 116, vol: 0.62, step: (i, t) => {
    const bass = [0, , 0, , , 3, , 5, , , 5, , 7, , 5, 3, -4, , -4, , , 0, , 3, , , -2, , -2, , 2, 5];
    const n = bass[i % 32];
    if (n !== undefined) pluck(t, N(n), 0.36, 0.14);
    if (i % 4 === 0) kick(t, 0.42);
    if (i % 4 === 2) hat(t);
    if (i % 8 === 4) snap(t, 0.22);
    if ([3, 6, 11, 14].includes(i % 16)) { const r = i % 32 < 16 ? 12 : 8; [0, 3, 7].forEach((x) => pluck(t, N(r + x + 12), 0.065, 0.08, 'square')); }
  } },
  // a heartbeat under the Face-Off clocks
  faceoff: { bpm: 128, vol: 0.7, step: (i, t) => {
    if (i % 8 === 0) kick(t, 0.6);
    if (i % 8 === 2) kick(t, 0.32);
    if (i % 4 === 2) hat(t, 0.07);
    const n = [0, , , 0, , , 1, , 0, , , 0, , , -2, ][i % 16];
    if (n !== undefined) pluck(t, N(n), 0.24, 0.1, 'sawtooth');
  } },
};

let bed = null;
let bedGain = null;

export function startBed(name) {
  if (!ctx || level < 2 || !BEDS[name]) return;
  if (bed?.name === name) return;
  stopBed(0.2);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(BEDS[name].vol || 1, ctx.currentTime + 0.5);
  g.connect(bedOut);
  bedGain = g;
  const b = { name, g, i: 0, next: ctx.currentTime + 0.1, rate: 1 };
  const run = () => {
    while (b.next < ctx.currentTime + 0.25) {
      if (b.next > ctx.currentTime) { bedGain = g; BEDS[name].step(b.i, b.next - ctx.currentTime); }
      b.i += 1;
      b.next += 60 / (BEDS[name].bpm * b.rate) / 4;
    }
  };
  b.timer = setInterval(run, 90);
  run();
  bed = b;
}

// faster when time is running out
export function rushBed(rate) { if (bed) bed.rate = rate; }

export function stopBed(fade = 0.35) {
  if (!bed) return;
  const b = bed;
  bed = null;
  clearInterval(b.timer);
  const t = ctx.currentTime;
  b.g.gain.cancelScheduledValues(t);
  b.g.gain.setValueAtTime(Math.max(0.0001, b.g.gain.value), t);
  b.g.gain.exponentialRampToValueAtTime(0.0001, t + fade);
  setTimeout(() => b.g.disconnect(), fade * 1000 + 300);
}
export const bedName = () => bed?.name || null;

// Lays a stretch of music down all at once (for checking levels offline).
export function previewBed(name, secs = 8) {
  const g = ctx.createGain();
  g.connect(bedOut);
  bedGain = g;
  const stepLen = 60 / BEDS[name].bpm / 4;
  for (let i = 0; i * stepLen < secs; i++) BEDS[name].step(i, i * stepLen);
}
export const BED_NAMES = Object.keys(BEDS);
