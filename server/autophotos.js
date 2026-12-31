// Finds photos in the background for Face-Off cards that are waiting for one. Uses the same
// one-request-a-second queue as the editor, steps aside while someone is searching for photos,
// and backs off when Wikimedia asks. It picks up where it left off after a restart.
const store = require('./store');
const photos = require('./photos');

const sleep = (ms) => new Promise((r) => { const t = setTimeout(r, ms); t.unref?.(); });
const QUIET_MS = Number(process.env.HOTSEAT_AUTO_QUIET_MS || 12000);
const BACKOFF_MS = Number(process.env.HOTSEAT_AUTO_BACKOFF_MS || 60000);
let lastEditorUse = 0;
let running = false;

const editorIsSearching = () => { lastEditorUse = Date.now(); };

async function patiently(fn) {
  let wait = BACKOFF_MS;
  for (;;) {
    while (Date.now() - lastEditorUse < QUIET_MS) await sleep(Math.min(1000, QUIET_MS));
    try {
      return await fn();
    } catch (e) {
      if (!e.busy) throw e;
      const ms = Math.max(wait, e.retryAfter * 1000);
      console.log(`[autophotos] Wikimedia asked us to slow down; trying again in ${Math.round(ms / 1000)}s`);
      await sleep(ms);
      wait = Math.min(wait * 2, 15 * 60000);
    }
  }
}

// Photos picked earlier that turn out to be paintings, maps and so on: swap for a plain photo.
async function replaceArt(onDeck) {
  const cards = store.uncheckedCards();
  const swapped = [];
  for (let i = 0; i < cards.length; i += 40) {
    const batch = cards.slice(i, i + 40);
    let art;
    try { art = (await patiently(() => photos.leadPhotos([...new Set(batch.map((c) => c.find))]))).art; } catch (e) { console.warn('[autophotos]', e.message); continue; }
    for (const card of batch.filter((c) => art.has(c.find))) {
      try {
        const [best] = await patiently(() => photos.searchPhotos(card.find.replace(/\s*\(.*\)$/, ''), '', { quick: true, auto: true }));
        if (!best) continue;
        const pic = await patiently(() => photos.fetchPhoto(best.id));
        const deck = await store.swapAutoPhoto(card.deckId, card.n, card.img, await store.saveImage(pic.mime, pic.data), best.credit);
        if (deck) { swapped.push(card.n); onDeck(deck); }
      } catch (e) { console.warn(`[autophotos] ${card.n}: ${e.message}`); }
    }
  }
  if (swapped.length) console.log(`[autophotos] swapped old art for plain photos: ${swapped.join(', ')}`);
}

async function run(onDeck) {
  if (running || process.env.HOTSEAT_AUTO_PHOTOS === 'off') return;
  running = true;
  const missed = [];
  let found = 0;
  try {
    const todo = store.waitingCards();
    if (todo.length) console.log(`[autophotos] finding photos for ${todo.length} cards`);
    for (let i = 0; i < todo.length; i += 40) {
      const batch = todo.slice(i, i + 40);
      let leads = new Map();
      try {
        leads = await patiently(() => photos.leadPhotos([...new Set(batch.map((c) => c.find))]));
      } catch (e) { console.warn('[autophotos]', e.message); }
      for (const card of batch) {
        try {
          let best = leads.get(card.find);
          if (!best) [best] = await patiently(() => photos.searchPhotos(card.n, card.hint, { quick: true, auto: true }));
          if (!best) { missed.push(card.n); continue; }
          const pic = await patiently(() => photos.fetchPhoto(best.id));
          const deck = await store.setCardPhoto(card.deckId, card.n, await store.saveImage(pic.mime, pic.data), best.credit);
          if (deck) { found += 1; onDeck(deck); }
        } catch (e) {
          missed.push(card.n);
          console.warn(`[autophotos] ${card.n}: ${e.message}`);
        }
      }
    }
    if (todo.length) console.log(`[autophotos] done: ${found} photos added${missed.length ? `, none found for ${missed.join(', ')}` : ''}`);
    await replaceArt(onDeck);
  } finally {
    running = false;
  }
}

module.exports = { run, editorIsSearching };
