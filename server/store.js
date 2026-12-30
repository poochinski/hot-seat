// The question database: Spin Trivia questions and Team Huddle lists.
//
// Where it keeps them, in order of preference:
//   1. Postgres, when DATABASE_URL is set (Railway). Edits survive redeploys.
//   2. A JSON file (server/data/local-db.json), for running on a laptop.
//      On Railway without a database this file is wiped on every redeploy.
//   3. The built-in lists only, if neither works. Edits last until a restart.
//
// The built-in lists (data/trivia.js, data/trivia-millionaire.js, data/huddle.js)
// are added the first time the database starts. A "seeds" record remembers which
// built-in questions were already added, so a question you edit or delete in the
// editor never comes back on the next deploy. New built-in questions added to the
// data files later are still picked up.

const fs = require('fs');
const path = require('path');
const { TRIVIA } = require('./data/trivia');
const { MILLIONAIRE } = require('./data/trivia-millionaire');
const { HUDDLE } = require('./data/huddle');
const { DECADES, TOPICS } = require('./data/categories');

const FILE = process.env.HOTSEAT_DATA_FILE || path.join(__dirname, 'data', 'local-db.json');

const keyOf = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
const clip = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

const builtinTrivia = () => [
  ...TRIVIA.map((q) => ({ d: q.d, t: q.t, q: q.q, a: q.a, f: q.f || null, source: 'Hot Seat' })),
  ...MILLIONAIRE.map((q) => ({ d: q.d, t: q.t, q: q.q, a: q.a, f: null, source: 'MillionaireDB' })),
];
const builtinHuddle = () => HUDDLE.map((h) => ({ d: h.d, t: h.t, prompt: h.prompt, answers: h.answers, secs: h.secs || null }));

let mode = 'builtin';
let problem = null; // shown in the editor when the database can't be reached
let pool = null;
let trivia = [];
let huddle = [];
let fileState = null;

// Start with the built-in lists so the game (and the tests) work before init().
function loadBuiltin() {
  let n = 0;
  trivia = builtinTrivia().map((q) => ({ id: 'b' + ++n, ...q, enabled: true }));
  huddle = builtinHuddle().map((h) => ({ id: 'b' + ++n, ...h, enabled: true }));
}
loadBuiltin();

// ─── validation ───────────────────────────────────────────────────────────────
class InputError extends Error {}

function cleanTrivia(input) {
  const d = String(input.d || '');
  const t = String(input.t || '');
  if (!DECADES.includes(d)) throw new InputError('Pick a decade.');
  if (!TOPICS.includes(t)) throw new InputError('Pick a topic.');
  const q = clip(input.q, 300);
  if (q.length < 8) throw new InputError('Write the question.');
  const a = (Array.isArray(input.a) ? input.a : []).slice(0, 4).map((x) => clip(x, 120));
  if (a.length !== 4 || a.some((x) => !x)) throw new InputError('Fill in the right answer and all three wrong answers.');
  if (new Set(a.map(keyOf)).size !== 4) throw new InputError('The four answers need to be different.');
  const f = clip(input.f, 300) || null;
  return { d, t, q, a, f, enabled: input.enabled !== false };
}

function cleanHuddle(input) {
  const d = String(input.d || '');
  const t = String(input.t || '');
  if (!DECADES.includes(d)) throw new InputError('Pick a decade.');
  if (!TOPICS.includes(t)) throw new InputError('Pick a topic.');
  const prompt = clip(input.prompt, 160);
  if (prompt.length < 6) throw new InputError('Write the prompt, like "Name the Beatles".');
  const seen = new Set();
  const answers = [];
  for (const item of Array.isArray(input.answers) ? input.answers : []) {
    const a = clip(item && item.a, 80);
    if (!a || seen.has(keyOf(a))) continue;
    seen.add(keyOf(a));
    const alias = [...new Set((Array.isArray(item.alias) ? item.alias : []).map((x) => clip(x, 80)).filter(Boolean))].slice(0, 12);
    answers.push(alias.length ? { a, alias } : { a });
  }
  if (answers.length < 3) throw new InputError('Add at least 3 answers.');
  if (answers.length > 80) throw new InputError('Keep it to 80 answers or fewer.');
  let secs = input.secs ? Math.round(Number(input.secs)) : null;
  if (secs != null && !(secs >= 30 && secs <= 180)) throw new InputError('The timer has to be between 30 and 180 seconds.');
  return { d, t, prompt, answers, secs, enabled: input.enabled !== false };
}

function assertUnique(list, field, value, id) {
  const k = keyOf(value);
  if (list.some((x) => keyOf(x[field]) === k && String(x.id) !== String(id))) {
    throw new InputError(field === 'q' ? 'That question is already in the list.' : 'That prompt is already in the list.');
  }
}

// ─── Postgres ────────────────────────────────────────────────────────────────
const rowTrivia = (r) => ({ id: r.id, d: r.decade, t: r.topic, q: r.question, a: r.answers, f: r.fact, source: r.source, enabled: r.enabled });
const rowHuddle = (r) => ({ id: r.id, d: r.decade, t: r.topic, prompt: r.prompt, answers: r.answers, secs: r.secs, enabled: r.enabled });

async function initPostgres() {
  const { Pool } = require('pg');
  const ssl = process.env.PGSSL === 'disable' ? false : { rejectUnauthorized: false };
  pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl, max: 4 });
  await pool.query(`CREATE TABLE IF NOT EXISTS trivia (
    id SERIAL PRIMARY KEY, decade TEXT NOT NULL, topic TEXT NOT NULL, question TEXT NOT NULL,
    answers JSONB NOT NULL, fact TEXT, source TEXT, enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ DEFAULT NOW())`);
  await pool.query(`CREATE TABLE IF NOT EXISTS huddle (
    id SERIAL PRIMARY KEY, decade TEXT NOT NULL, topic TEXT NOT NULL, prompt TEXT NOT NULL,
    answers JSONB NOT NULL, secs INT, enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ DEFAULT NOW())`);
  await pool.query(`CREATE TABLE IF NOT EXISTS seeds (kind TEXT NOT NULL, key TEXT NOT NULL, PRIMARY KEY (kind, key))`);

  // add any built-in questions this database hasn't seen before
  const seeded = new Set((await pool.query('SELECT kind, key FROM seeds')).rows.map((r) => r.kind + ':' + r.key));
  const newT = builtinTrivia().filter((q) => !seeded.has('trivia:' + keyOf(q.q)));
  const newH = builtinHuddle().filter((h) => !seeded.has('huddle:' + keyOf(h.prompt)));
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const q of newT) {
      await client.query('INSERT INTO trivia (decade, topic, question, answers, fact, source) VALUES ($1,$2,$3,$4,$5,$6)',
        [q.d, q.t, q.q, JSON.stringify(q.a), q.f, q.source]);
      await client.query('INSERT INTO seeds (kind, key) VALUES ($1,$2) ON CONFLICT DO NOTHING', ['trivia', keyOf(q.q)]);
    }
    for (const h of newH) {
      await client.query('INSERT INTO huddle (decade, topic, prompt, answers, secs) VALUES ($1,$2,$3,$4,$5)',
        [h.d, h.t, h.prompt, JSON.stringify(h.answers), h.secs]);
      await client.query('INSERT INTO seeds (kind, key) VALUES ($1,$2) ON CONFLICT DO NOTHING', ['huddle', keyOf(h.prompt)]);
    }
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
  if (newT.length || newH.length) console.log(`[db] added ${newT.length} built-in questions and ${newH.length} huddle lists`);

  trivia = (await pool.query('SELECT * FROM trivia ORDER BY id')).rows.map(rowTrivia);
  huddle = (await pool.query('SELECT * FROM huddle ORDER BY id')).rows.map(rowHuddle);
  mode = 'postgres';
}

// ─── JSON file ───────────────────────────────────────────────────────────────
function writeFile() {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify({ ...fileState, trivia, huddle }));
  fs.renameSync(tmp, FILE);
}

function initFile() {
  fileState = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : { nextId: 1, seeds: [], trivia: [], huddle: [] };
  const seeded = new Set(fileState.seeds);
  trivia = fileState.trivia;
  huddle = fileState.huddle;
  for (const q of builtinTrivia()) {
    if (seeded.has('trivia:' + keyOf(q.q))) continue;
    trivia.push({ id: fileState.nextId++, ...q, enabled: true });
    fileState.seeds.push('trivia:' + keyOf(q.q));
  }
  for (const h of builtinHuddle()) {
    if (seeded.has('huddle:' + keyOf(h.prompt))) continue;
    huddle.push({ id: fileState.nextId++, ...h, enabled: true });
    fileState.seeds.push('huddle:' + keyOf(h.prompt));
  }
  writeFile();
  mode = 'file';
}

// ─── public API ──────────────────────────────────────────────────────────────
async function init() {
  if (process.env.DATABASE_URL) {
    try {
      await initPostgres();
      console.log(`[db] Postgres ready: ${trivia.length} questions, ${huddle.length} huddle lists`);
      return;
    } catch (e) {
      problem = `Couldn't reach the database (${e.message}). Using the built-in questions; edits won't be saved.`;
      console.error('[db]', problem);
      pool = null;
      loadBuiltin();
      return;
    }
  }
  try {
    initFile();
    console.log(`[db] no DATABASE_URL, saving to ${FILE}: ${trivia.length} questions, ${huddle.length} huddle lists`);
  } catch (e) {
    problem = `Couldn't open ${FILE} (${e.message}). Edits won't be saved.`;
    console.error('[db]', problem);
    loadBuiltin();
  }
}

function info() {
  return { mode, problem, decades: DECADES, topics: TOPICS };
}

const triviaAll = () => trivia;
const huddleAll = () => huddle;
// If every question got switched off, fall back to the built-in list so a game never stalls.
let fallbackT = null;
let fallbackH = null;
function activeTrivia() {
  const on = trivia.filter((q) => q.enabled);
  if (on.length) return on;
  let n = 0;
  return (fallbackT ||= builtinTrivia().map((q) => ({ id: 'f' + ++n, ...q, enabled: true })));
}
function activeHuddle() {
  const on = huddle.filter((h) => h.enabled);
  if (on.length) return on;
  let n = 0;
  return (fallbackH ||= builtinHuddle().map((h) => ({ id: 'f' + ++n, ...h, enabled: true })));
}

async function saveTrivia(input) {
  const v = cleanTrivia(input);
  const id = input.id ?? null;
  assertUnique(trivia, 'q', v.q, id);
  const existing = id != null ? trivia.find((q) => String(q.id) === String(id)) : null;
  if (id != null && !existing) throw new InputError('That question was deleted.');
  let saved;
  if (mode === 'postgres') {
    const r = existing
      ? await pool.query('UPDATE trivia SET decade=$1, topic=$2, question=$3, answers=$4, fact=$5, enabled=$6, updated_at=NOW() WHERE id=$7 RETURNING *',
        [v.d, v.t, v.q, JSON.stringify(v.a), v.f, v.enabled, existing.id])
      : await pool.query('INSERT INTO trivia (decade, topic, question, answers, fact, enabled, source) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *',
        [v.d, v.t, v.q, JSON.stringify(v.a), v.f, v.enabled, 'Editor']);
    saved = rowTrivia(r.rows[0]);
  } else {
    saved = existing ? { ...existing, ...v } : { id: mode === 'file' ? fileState.nextId++ : 'n' + Date.now(), ...v, source: 'Editor' };
  }
  trivia = existing ? trivia.map((q) => (q === existing ? saved : q)) : [...trivia, saved];
  if (mode === 'file') writeFile();
  return saved;
}

async function removeTrivia(id) {
  const existing = trivia.find((q) => String(q.id) === String(id));
  if (!existing) return false;
  if (mode === 'postgres') await pool.query('DELETE FROM trivia WHERE id=$1', [existing.id]);
  trivia = trivia.filter((q) => q !== existing);
  if (mode === 'file') writeFile();
  return true;
}

async function saveHuddle(input) {
  const v = cleanHuddle(input);
  const id = input.id ?? null;
  assertUnique(huddle, 'prompt', v.prompt, id);
  const existing = id != null ? huddle.find((h) => String(h.id) === String(id)) : null;
  if (id != null && !existing) throw new InputError('That list was deleted.');
  let saved;
  if (mode === 'postgres') {
    const r = existing
      ? await pool.query('UPDATE huddle SET decade=$1, topic=$2, prompt=$3, answers=$4, secs=$5, enabled=$6, updated_at=NOW() WHERE id=$7 RETURNING *',
        [v.d, v.t, v.prompt, JSON.stringify(v.answers), v.secs, v.enabled, existing.id])
      : await pool.query('INSERT INTO huddle (decade, topic, prompt, answers, secs, enabled) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
        [v.d, v.t, v.prompt, JSON.stringify(v.answers), v.secs, v.enabled]);
    saved = rowHuddle(r.rows[0]);
  } else {
    saved = existing ? { ...existing, ...v } : { id: mode === 'file' ? fileState.nextId++ : 'n' + Date.now(), ...v };
  }
  huddle = existing ? huddle.map((h) => (h === existing ? saved : h)) : [...huddle, saved];
  if (mode === 'file') writeFile();
  return saved;
}

async function removeHuddle(id) {
  const existing = huddle.find((h) => String(h.id) === String(id));
  if (!existing) return false;
  if (mode === 'postgres') await pool.query('DELETE FROM huddle WHERE id=$1', [existing.id]);
  huddle = huddle.filter((h) => h !== existing);
  if (mode === 'file') writeFile();
  return true;
}

module.exports = {
  init, info, InputError,
  triviaAll, huddleAll, activeTrivia, activeHuddle,
  saveTrivia, removeTrivia, saveHuddle, removeHuddle,
};
