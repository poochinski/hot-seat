// Sounds for the TV. Browsers only allow audio after a click, so the TV page
// asks for one click at the start ("Start the show").
let ctx = null;
const clips = {};

export function unlockAudio() {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
  } catch { /* no audio */ }
  ['buzz', 'correct', 'wrong'].forEach((n) => {
    if (!clips[n]) {
      const a = new Audio(`/sounds/${n}.mp3`);
      a.preload = 'auto';
      clips[n] = a;
    }
  });
}

export function play(name, volume = 0.8) {
  const a = clips[name];
  if (!a) return;
  try {
    a.volume = volume;
    a.currentTime = 0;
    a.play().catch(() => {});
  } catch { /* ignore */ }
}

function blip(when, freq, length = 0.035, gain = 0.05, type = 'square') {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(gain, when);
  g.gain.exponentialRampToValueAtTime(0.0001, when + length);
  o.connect(g).connect(ctx.destination);
  o.start(when);
  o.stop(when + length + 0.01);
}

// Slot-machine ticks that slow down as the reels stop.
export function spinTicks(totalMs = 3300) {
  if (!ctx) return;
  const start = ctx.currentTime + 0.02;
  let t = 0;
  let gap = 0.045;
  while (t < totalMs / 1000) {
    blip(start + t, 1150 + Math.random() * 120);
    t += gap;
    gap *= 1.07;
  }
  const end = start + totalMs / 1000;
  [784, 988, 1319].forEach((f, i) => blip(end + i * 0.09, f, 0.18, 0.06, 'triangle'));
}

export function chime() {
  if (!ctx) return;
  const t = ctx.currentTime + 0.02;
  [659, 880].forEach((f, i) => blip(t + i * 0.12, f, 0.25, 0.07, 'sine'));
}

export function tick() {
  if (!ctx) return;
  blip(ctx.currentTime + 0.01, 900, 0.03, 0.03, 'sine');
}
