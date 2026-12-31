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
const crypto = require('crypto');
const path = require('path');
const { TRIVIA } = require('./data/trivia');
const { MILLIONAIRE } = require('./data/trivia-millionaire');
const { HUDDLE } = require('./data/huddle');
const { MORE } = require('./data/huddle-more');
const { DECKS } = require('./data/faceoff');
const { EXTRA } = require('./data/faceoff-extra');
const { withArtist } = require('./data/song-artists');
const { DECADES, TOPICS } = require('./data/categories');

const FILE = process.env.HOTSEAT_DATA_FILE || path.join(__dirname, 'data', 'local-db.json');

const keyOf = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
const clip = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

const builtinTrivia = () => [
  ...TRIVIA.map((q) => ({ d: q.d, t: q.t, q: q.q, a: q.a, f: q.f || null, source: 'Hot Seat' })),
  ...MILLIONAIRE.map((q) => ({ d: q.d, t: q.t, q: q.q, a: q.a, f: null, source: 'MillionaireDB' })),
];
const builtinHuddle = () => [...HUDDLE, ...MORE].map((h) => ({ d: h.d, t: h.t, prompt: h.prompt, answers: h.answers, secs: h.secs || null }));
const builtinDecks = () => DECKS.map((d) => ({ name: d.name, kind: d.kind || 'picture', icon: d.icon || null, items: d.items.map(withArtist) }));
const UPLOAD_DIR = process.env.HOTSEAT_UPLOAD_DIR || path.join(path.dirname(FILE), 'uploads');

let mode = 'builtin';
let problem = null; // shown in the editor when the database can't be reached
let pool = null;
let trivia = [];
let huddle = [];
let decks = [];
const memImages = new Map(); // uploads when there's no database or file storage
let fileState = null;

// Start with the built-in lists so the game (and the tests) work before init().
function loadBuiltin() {
  let n = 0;
  trivia = builtinTrivia().map((q) => ({ id: 'b' + ++n, ...q, enabled: true }));
  huddle = builtinHuddle().map((h) => ({ id: 'b' + ++n, ...h, enabled: true }));
  decks = builtinDecks().map((d) => ({ id: 'b' + ++n, ...d, enabled: true }));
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

// uploaded pictures live at /img/<number>-<fingerprint>. The fingerprint is part of the address
// so two different pictures can never share one (numbers restart when storage is reset, and
// browsers keep pictures for a long time).
const IMG_RE = /^\/(fo\/[a-z0-9/_.-]+|img\/\d+(-[a-f0-9]{8,64})?)$/i;
const fingerprint = (buf) => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16);
// Deck icons are always 3D emoji pictures (/fo/…), never photos. A new deck gets the first
// 3D picture in it, or one picked from its name, or a framed picture.
const ICON_WORDS = [[/dog|pupp|canine/i, '/fo/f/dog-face.webp'], [/spice|salt|condiment|season/i, '/fo/f/salt.webp']];
function deckIcon(name, wanted, items) {
  if (wanted && /^\/fo\//.test(wanted)) return wanted;
  const builtin = DECKS.find((d) => keyOf(d.name) === keyOf(name));
  if (builtin && builtin.icon) return builtin.icon;
  const emoji = items.find((i) => i.img && /^\/fo\/(f|o)\//.test(i.img));
  if (emoji) return emoji.img;
  const byName = ICON_WORDS.find(([re]) => re.test(name));
  return byName ? byName[1] : '/fo/f/framed-picture.webp';
}

function cleanDeck(input) {
  const name = clip(input.name, 40);
  if (name.length < 2) throw new InputError('Give the deck a name.');
  const seen = new Set();
  const items = [];
  for (const raw of Array.isArray(input.items) ? input.items : []) {
    const n = clip(raw && raw.n, 80);
    if (!n || seen.has(keyOf(n))) continue;
    const img = raw.img && IMG_RE.test(raw.img) ? String(raw.img) : null;
    const text = img ? null : clip(String(raw.text || '').replace(/\r/g, ''), 200) || null;
    const e = !img && !text ? clip(raw.e, 8) || null : null;
    // a card still waiting for the server to find its photo
    const find = !img && !text && !e ? clip(raw.find, 80) : '';
    if (!img && !text && !e && !find) continue;
    seen.add(keyOf(n));
    const alias = [...new Set((Array.isArray(raw.alias) ? raw.alias : []).map((x) => clip(x, 80)).filter(Boolean))].slice(0, 12);
    const item = { n };
    const credit = img && img.startsWith('/img/') ? clip(raw.credit, 160) : '';
    if (img) item.img = img; else if (text) item.text = String(raw.text).replace(/\r/g, '').slice(0, 200).trim(); else if (e) item.e = e; else item.find = find;
    if (find && raw.hint) item.hint = clip(raw.hint, 30);
    if (img && raw.auto) item.auto = true; // photo picked by the server, not yet looked at
    if (alias.length) item.alias = alias;
    if (credit) item.credit = credit;
    items.push(item);
  }
  if (items.length < 4) throw new InputError('A deck needs at least 4 pictures or clues.');
  if (items.length > 150) throw new InputError('Keep a deck to 150 items or fewer.');
  const icon = deckIcon(name, input.icon && IMG_RE.test(input.icon) ? String(input.icon) : null, items);
  const kind = items.every((i) => i.text) ? 'text' : 'picture';
  return { name, kind, icon, items, enabled: input.enabled !== false };
}

function assertUnique(list, field, value, id) {
  const k = keyOf(value);
  if (list.some((x) => keyOf(x[field]) === k && String(x.id) !== String(id))) {
    throw new InputError(field === 'q' ? 'That question is already in the list.' : field === 'name' ? 'There is already a deck with that name.' : 'That prompt is already in the list.');
  }
}

// Extra cards for decks (data/faceoff-extra.js). Each is added once and remembered, so a card
// you delete stays deleted. Existing cards, photos and settings are never touched, and a deck
// you deleted or renamed isn't brought back.
const singular = (s) => keyOf(s).replace(/s$/, '');
function planExtras(seeded) {
  const plan = { changed: [], created: [], keys: [], count: 0 };
  for (const x of EXTRA) {
    const dk = keyOf(x.deck);
    const fresh = x.cards.filter((c) => !seeded.has(`card:${dk}/${keyOf(c.n)}`));
    if (!fresh.length) continue;
    const names = [dk, ...(x.also || [])];
    const deck = decks.find((d) => names.includes(keyOf(d.name)));
    const have = new Set((deck ? deck.items : []).map((i) => singular(i.n)));
    const add = fresh.filter((c) => !have.has(singular(c.n))).map((c) => (c.text ? withArtist(c) : { ...c, hint: x.hint }));
    if (deck) {
      const room = add.slice(0, Math.max(0, 150 - deck.items.length));
      if (room.length) plan.changed.push({ deck, items: [...deck.items, ...room] });
      plan.count += room.length;
    } else if (!seeded.has('deck:' + dk) && x.icon) {
      plan.created.push({ name: x.deck, kind: 'picture', icon: x.icon, items: add });
      plan.keys.push(['deck', dk]);
      plan.count += add.length;
    }
    for (const c of fresh) plan.keys.push(['card', `${dk}/${keyOf(c.n)}`]);
  }
  return plan;
}

// ─── Postgres ────────────────────────────────────────────────────────────────
const rowTrivia = (r) => ({ id: r.id, d: r.decade, t: r.topic, q: r.question, a: r.answers, f: r.fact, source: r.source, enabled: r.enabled });
const rowHuddle = (r) => ({ id: r.id, d: r.decade, t: r.topic, prompt: r.prompt, answers: r.answers, secs: r.secs, enabled: r.enabled });
const rowDeck = (r) => ({ id: String(r.id), name: r.name, kind: r.kind, icon: r.icon, items: r.items, enabled: r.enabled });

async function initPostgres() {
  const { Pool } = require('pg');
  const ssl = process.env.PGSSL === 'disable' ? false : { rejectUnauthorized: false };
  pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl, max: 4, connectionTimeoutMillis: 8000 });
  // a dropped idle connection must not take the game down; the next query reconnects
  pool.on('error', (e) => console.error('[db] connection dropped:', e.message));
  await pool.query(`CREATE TABLE IF NOT EXISTS trivia (
    id SERIAL PRIMARY KEY, decade TEXT NOT NULL, topic TEXT NOT NULL, question TEXT NOT NULL,
    answers JSONB NOT NULL, fact TEXT, source TEXT, enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ DEFAULT NOW())`);
  await pool.query(`CREATE TABLE IF NOT EXISTS huddle (
    id SERIAL PRIMARY KEY, decade TEXT NOT NULL, topic TEXT NOT NULL, prompt TEXT NOT NULL,
    answers JSONB NOT NULL, secs INT, enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ DEFAULT NOW())`);
  await pool.query(`CREATE TABLE IF NOT EXISTS decks (
    id SERIAL PRIMARY KEY, name TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'picture', icon TEXT,
    items JSONB NOT NULL, enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ DEFAULT NOW())`);
  await pool.query(`CREATE TABLE IF NOT EXISTS images (
    id SERIAL PRIMARY KEY, mime TEXT NOT NULL, data BYTEA NOT NULL, created_at TIMESTAMPTZ DEFAULT NOW())`);
  await pool.query('ALTER TABLE images ADD COLUMN IF NOT EXISTS hash TEXT');
  await pool.query(`CREATE TABLE IF NOT EXISTS seeds (kind TEXT NOT NULL, key TEXT NOT NULL, PRIMARY KEY (kind, key))`);

  // add any built-in questions this database hasn't seen before
  const seeded = new Set((await pool.query('SELECT kind, key FROM seeds')).rows.map((r) => r.kind + ':' + r.key));
  const newT = builtinTrivia().filter((q) => !seeded.has('trivia:' + keyOf(q.q)));
  const newH = builtinHuddle().filter((h) => !seeded.has('huddle:' + keyOf(h.prompt)));
  const newD = builtinDecks().filter((d) => !seeded.has('deck:' + keyOf(d.name)));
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
    for (const d of newD) {
      await client.query('INSERT INTO decks (name, kind, icon, items) VALUES ($1,$2,$3,$4)', [d.name, d.kind, d.icon, JSON.stringify(d.items)]);
      await client.query('INSERT INTO seeds (kind, key) VALUES ($1,$2) ON CONFLICT DO NOTHING', ['deck', keyOf(d.name)]);
    }
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
  if (newT.length || newH.length || newD.length) console.log(`[db] added ${newT.length} built-in questions, ${newH.length} huddle lists, ${newD.length} Face-Off decks`);

  trivia = (await pool.query('SELECT * FROM trivia ORDER BY id')).rows.map(rowTrivia);
  huddle = (await pool.query('SELECT * FROM huddle ORDER BY id')).rows.map(rowHuddle);
  decks = (await pool.query('SELECT * FROM decks ORDER BY id')).rows.map(rowDeck);

  // older pictures: add fingerprints, then point decks at the fingerprinted addresses
  for (const r of (await pool.query('SELECT id, data FROM images WHERE hash IS NULL')).rows) {
    await pool.query('UPDATE images SET hash=$1 WHERE id=$2', [fingerprint(r.data), r.id]);
  }
  const hashes = new Map((await pool.query('SELECT id, hash FROM images')).rows.map((r) => [String(r.id), r.hash]));
  const upgrade = (img) => {
    const m = /^\/img\/(\d+)$/.exec(img || '');
    return m && hashes.has(m[1]) ? `/img/${m[1]}-${hashes.get(m[1])}` : img;
  };
  for (const d of decks) {
    const items = d.items.map((it) => (it.img ? { ...it, img: upgrade(it.img) } : it));
    const icon = deckIcon(d.name, d.icon, items);
    if (icon !== d.icon || items.some((it, i) => it.img !== d.items[i].img)) {
      await pool.query('UPDATE decks SET items=$1, icon=$2 WHERE id=$3', [JSON.stringify(items), icon, Number(d.id)]);
      d.items = items;
      d.icon = icon;
      console.log(`[db] updated picture addresses / icon for the "${d.name}" deck`);
    }
  }

  const extra = planExtras(seeded);
  if (extra.keys.length) {
    const c = await pool.connect();
    try {
      await c.query('BEGIN');
      for (const { deck, items } of extra.changed) await c.query('UPDATE decks SET items=$1, updated_at=NOW() WHERE id=$2', [JSON.stringify(items), Number(deck.id)]);
      for (const d of extra.created) {
        await c.query('INSERT INTO decks (name, kind, icon, items) VALUES ($1,$2,$3,$4)', [d.name, d.kind, d.icon, JSON.stringify(d.items)]);
      }
      for (const [kind, key] of extra.keys) await c.query('INSERT INTO seeds (kind, key) VALUES ($1,$2) ON CONFLICT DO NOTHING', [kind, key]);
      await c.query('COMMIT');
    } catch (e) {
      await c.query('ROLLBACK');
      throw e;
    } finally {
      c.release();
    }
    decks = (await pool.query('SELECT * FROM decks ORDER BY id')).rows.map(rowDeck);
    console.log(`[db] added ${extra.count} more Face-Off cards (${extra.created.length} new decks)`);
  }
  const artists = planArtists(seeded);
  if (artists) {
    for (const { deck, items } of artists) {
      await pool.query('UPDATE decks SET items=$1, updated_at=NOW() WHERE id=$2', [JSON.stringify(items), Number(deck.id)]);
      deck.items = items;
      console.log(`[db] added artists to the "${deck.name}" deck`);
    }
    await pool.query("INSERT INTO seeds (kind, key) VALUES ('fix', 'song-artists') ON CONFLICT DO NOTHING");
  }
  mode = 'postgres';
}

// One-time: put the artist on song clues that were saved without one.
function planArtists(seeded) {
  if (seeded.has('fix:song-artists')) return null;
  return decks.map((deck) => ({ deck, items: deck.items.map(withArtist) })).filter(({ deck, items }) => items.some((it, i) => it !== deck.items[i]));
}

// ─── JSON file ───────────────────────────────────────────────────────────────
function writeFile() {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify({ ...fileState, trivia, huddle, decks }));
  fs.renameSync(tmp, FILE);
}

function initFile() {
  fileState = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : { nextId: 1, seeds: [], trivia: [], huddle: [] };
  const seeded = new Set(fileState.seeds);
  fileState.decks ||= [];
  trivia = fileState.trivia;
  huddle = fileState.huddle;
  decks = fileState.decks;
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
  for (const d of decks) d.icon = deckIcon(d.name, d.icon, d.items);
  for (const d of builtinDecks()) {
    if (seeded.has('deck:' + keyOf(d.name))) continue;
    decks.push({ id: String(fileState.nextId++), ...d, enabled: true });
    fileState.seeds.push('deck:' + keyOf(d.name));
  }
  const extra = planExtras(new Set(fileState.seeds));
  for (const { deck, items } of extra.changed) deck.items = items;
  for (const d of extra.created) decks.push({ id: String(fileState.nextId++), ...d, enabled: true });
  for (const [kind, key] of extra.keys) fileState.seeds.push(`${kind}:${key}`);
  const artists = planArtists(new Set(fileState.seeds));
  if (artists) {
    for (const { deck, items } of artists) deck.items = items;
    fileState.seeds.push('fix:song-artists');
  }
  writeFile();
  mode = 'file';
}

// ─── public API ──────────────────────────────────────────────────────────────
const RETRY_MS = Number(process.env.HOTSEAT_DB_RETRY_MS) || 3000;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function connect() {
  try {
    await initPostgres();
    problem = null;
    const off = [...trivia, ...huddle, ...decks].filter((x) => !x.enabled).length;
    console.log(`[db] Postgres ready: ${trivia.length} questions, ${huddle.length} huddle lists, ${decks.length} Face-Off decks (${off} turned off)`);
    return null;
  } catch (e) {
    const old = pool;
    pool = null;
    mode = 'builtin';
    if (old) old.end().catch(() => {});
    return e;
  }
}

// If the database is slow to wake up, wait for it: falling back to the built-in lists would
// bring back everything that was turned off. If it still isn't there, start anyway and keep trying.
async function init(onLate) {
  if (process.env.DATABASE_URL) {
    let err;
    const giveUp = Date.now() + RETRY_MS * 8;
    while (Date.now() < giveUp) {
      err = await connect();
      if (!err) return;
      console.error(`[db] not ready (${err.message}), trying again`);
      await wait(RETRY_MS);
    }
    problem = `Can't reach the database yet (${err.message}). Using the built-in questions for now and still trying. Don't edit until this message is gone.`;
    console.error('[db]', problem);
    loadBuiltin();
    (async () => {
      while (await connect()) { loadBuiltin(); await wait(RETRY_MS * 5); }
      if (onLate) onLate();
    })();
    return;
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
const decksAll = () => decks;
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

// ─── Face-Off decks ──────────────────────────────────────────────────────────
let fallbackD = null;
const ready = (it) => !!(it.img || it.text || it.e);
function activeDecks() {
  // cards still waiting for a photo stay out of the game
  const on = decks.filter((d) => d.enabled).map((d) => ({ ...d, items: d.items.filter(ready) })).filter((d) => d.items.length >= 4);
  if (on.length >= 3) return on;
  let n = 0;
  return (fallbackD ||= builtinDecks().map((d) => ({ id: 'f' + ++n, ...d, enabled: true })));
}
const findDeck = (id) => decks.find((d) => String(d.id) === String(id)) || (fallbackD || []).find((d) => String(d.id) === String(id));

// deck writes happen one at a time, so an edit and a background photo can't overwrite each other
let deckLock = Promise.resolve();
function locked(fn) {
  const run = deckLock.then(fn);
  deckLock = run.catch(() => {});
  return run;
}

const waitingCards = () => decks.flatMap((d) => d.items.filter((it) => !ready(it) && it.find).map((it) => ({ deckId: d.id, n: it.n, find: it.find, hint: it.hint || '' })));

// The background photo finder found one. Returns the updated deck, or null if the card has
// since been deleted, renamed or given a picture.
const setCardPhoto = (deckId, n, img, credit) => locked(async () => {
  const deck = decks.find((d) => String(d.id) === String(deckId));
  const at = deck ? deck.items.findIndex((it) => it.n === n && !ready(it)) : -1;
  if (at < 0) return null;
  const { find, hint, ...rest } = deck.items[at];
  const items = deck.items.slice();
  items[at] = { ...rest, img, ...(credit ? { credit } : {}), auto: true };
  if (mode === 'postgres') await pool.query('UPDATE decks SET items=$1, updated_at=NOW() WHERE id=$2', [JSON.stringify(items), Number(deck.id)]);
  const saved = { ...deck, items };
  decks = decks.map((d) => (d === deck ? saved : d));
  if (mode === 'file') writeFile();
  return saved;
});

// Photos the server picked from Wikipedia that nobody has looked at yet, and a way to swap one.
const uncheckedCards = () => decks.flatMap((d) => d.items.filter((it) => it.auto && /^Wikipedia: /.test(it.credit || ''))
  .map((it) => ({ deckId: d.id, n: it.n, img: it.img, find: it.credit.slice(11) })));
const swapAutoPhoto = (deckId, n, oldImg, img, credit) => locked(async () => {
  const deck = decks.find((d) => String(d.id) === String(deckId));
  const at = deck ? deck.items.findIndex((it) => it.n === n && it.auto && it.img === oldImg) : -1;
  if (at < 0) return null;
  const items = deck.items.slice();
  items[at] = { ...items[at], img, credit };
  if (mode === 'postgres') await pool.query('UPDATE decks SET items=$1, updated_at=NOW() WHERE id=$2', [JSON.stringify(items), Number(deck.id)]);
  const saved = { ...deck, items };
  decks = decks.map((d) => (d === deck ? saved : d));
  if (mode === 'file') writeFile();
  return saved;
});

const saveDeck = (input) => locked(() => saveDeckNow(input));
async function saveDeckNow(input) {
  const v = cleanDeck(input);
  const id = input.id ?? null;
  assertUnique(decks, 'name', v.name, id);
  const existing = id != null ? decks.find((d) => String(d.id) === String(id)) : null;
  if (id != null && !existing) throw new InputError('That deck was deleted.');
  // photos that arrived while this deck was open in the editor
  if (existing) {
    v.items = v.items.map((it) => {
      const now = !ready(it) && existing.items.find((x) => x.n === it.n && x.img);
      return now ? { ...it, find: undefined, hint: undefined, img: now.img, credit: now.credit, auto: now.auto } : it;
    });
  }
  let saved;
  if (mode === 'postgres') {
    const r = existing
      ? await pool.query('UPDATE decks SET name=$1, kind=$2, icon=$3, items=$4, enabled=$5, updated_at=NOW() WHERE id=$6 RETURNING *',
        [v.name, v.kind, v.icon, JSON.stringify(v.items), v.enabled, Number(existing.id)])
      : await pool.query('INSERT INTO decks (name, kind, icon, items, enabled) VALUES ($1,$2,$3,$4,$5) RETURNING *',
        [v.name, v.kind, v.icon, JSON.stringify(v.items), v.enabled]);
    saved = rowDeck(r.rows[0]);
  } else {
    saved = existing ? { ...existing, ...v } : { id: mode === 'file' ? String(fileState.nextId++) : 'n' + Date.now(), ...v };
  }
  decks = existing ? decks.map((d) => (d === existing ? saved : d)) : [...decks, saved];
  if (mode === 'file') writeFile();
  return saved;
}

const removeDeck = (id) => locked(() => removeDeckNow(id));
async function removeDeckNow(id) {
  const existing = decks.find((d) => String(d.id) === String(id));
  if (!existing) return false;
  if (mode === 'postgres') await pool.query('DELETE FROM decks WHERE id=$1', [Number(existing.id)]);
  decks = decks.filter((d) => d !== existing);
  if (mode === 'file') writeFile();
  return true;
}

// ─── uploaded pictures ───────────────────────────────────────────────────────
const MIMES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
async function saveImage(mime, base64OrBuffer) {
  if (!MIMES[mime]) throw new InputError('Use a JPG, PNG or WebP picture.');
  const data = Buffer.isBuffer(base64OrBuffer) ? base64OrBuffer : Buffer.from(String(base64OrBuffer || ''), 'base64');
  if (data.length < 100) throw new InputError("That picture didn't come through. Try again.");
  if (data.length > 3 * 1024 * 1024) throw new InputError('That picture is too big (3 MB max).');
  const hash = fingerprint(data);
  if (mode === 'postgres') {
    const r = await pool.query('INSERT INTO images (mime, data, hash) VALUES ($1,$2,$3) RETURNING id', [mime, data, hash]);
    return `/img/${r.rows[0].id}-${hash}`;
  }
  if (mode === 'file') {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    fileState.nextImage = (fileState.nextImage || 1);
    const id = fileState.nextImage++;
    fs.writeFileSync(path.join(UPLOAD_DIR, `${id}.${MIMES[mime]}`), data);
    writeFile();
    return `/img/${id}-${hash}`;
  }
  const id = memImages.size + 1;
  memImages.set(id, { mime, data, hash });
  return `/img/${id}-${hash}`;
}

// ref is "<number>-<fingerprint>" (or a bare number from before fingerprints). A fingerprint
// that doesn't match the stored picture means a stale address: nothing is served.
async function getImage(ref) {
  const m = /^(\d+)(?:-([a-f0-9]{8,64}))?$/i.exec(String(ref || ''));
  if (!m) return null;
  const n = Number(m[1]);
  const want = m[2] ? m[2].toLowerCase() : null;
  let img = null;
  if (mode === 'postgres') {
    const r = await pool.query('SELECT mime, data, hash FROM images WHERE id=$1', [n]);
    img = r.rows[0] || null;
  } else if (mode === 'file') {
    for (const [mime, ext] of Object.entries(MIMES)) {
      const p = path.join(UPLOAD_DIR, `${n}.${ext}`);
      if (fs.existsSync(p)) { img = { mime, data: fs.readFileSync(p) }; break; }
    }
  } else {
    img = memImages.get(n) || null;
  }
  if (!img) return null;
  const hash = img.hash || fingerprint(img.data);
  if (want && !hash.startsWith(want)) return null;
  return { mime: img.mime, data: img.data, exact: !!want };
}

module.exports = {
  init, info, InputError,
  triviaAll, huddleAll, decksAll, activeTrivia, activeHuddle, activeDecks, findDeck,
  saveTrivia, removeTrivia, saveHuddle, removeHuddle, saveDeck, removeDeck, saveImage, getImage, waitingCards, setCardPhoto, uncheckedCards, swapAutoPhoto,
};
