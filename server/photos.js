// Photo search for the Face-Off editor. Runs on the game server (Railway), so it uses
// the server's own connection. Sources, all free to reuse:
//   1. the lead photo of the matching English Wikipedia article (usually the best match)
//   2. Wikimedia Commons file search
//   3. Openverse (CC-licensed photos, mostly Flickr), only if Wikimedia finds too little
// Wikimedia asks API users to send a User-Agent with contact details and to go slowly,
// so every outgoing request goes through one queue, at most one a second, and results
// are cached. Thumbnails are requested at a standard Wikimedia size (500px).

const WIKI = process.env.HOTSEAT_WIKIPEDIA_API || 'https://en.wikipedia.org/w/api.php';
const COMMONS = process.env.HOTSEAT_COMMONS_API || 'https://commons.wikimedia.org/w/api.php';
const OPENVERSE = process.env.HOTSEAT_OPENVERSE_API || 'https://api.openverse.org/v1/images/';
const UA = 'HotSeatFamilyGame/1.0 (https://github.com/poochinski/hot-seat; family party trivia game)';
const GAP_MS = Number(process.env.HOTSEAT_PHOTO_GAP_MS || 1100);
const THUMB = 500;

// pictures may only be imported from these hosts (plus test overrides)
const IMPORT_HOSTS = new Set(['upload.wikimedia.org', 'api.openverse.org', ...(process.env.HOTSEAT_PHOTO_HOSTS || '').split(',').filter(Boolean)]);

class PhotoError extends Error {}

// ─── one-at-a-time request queue ─────────────────────────────────────────────
let chain = Promise.resolve();
let last = 0;
function queued(fn) {
  const run = chain.then(async () => {
    const wait = last + GAP_MS - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    last = Date.now();
    return fn();
  });
  chain = run.catch(() => {});
  return run;
}

async function getJson(url) {
  return queued(async () => {
    const res = await fetch(url, { headers: { 'User-Agent': UA, 'Api-User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(12000) });
    if (res.status === 429) throw new PhotoError('Wikimedia says too many requests right now. Wait a minute and try again.');
    if (!res.ok) throw new PhotoError(`The photo search failed (${res.status}).`);
    return res.json();
  });
}

const stripHtml = (s) => String(s || '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();
const qs = (o) => new URLSearchParams(Object.entries(o).filter(([, v]) => v != null)).toString();

// ─── sources ─────────────────────────────────────────────────────────────────
async function wikipediaLead(q) {
  const d = await getJson(`${WIKI}?${qs({
    action: 'query', format: 'json', formatversion: 2, redirects: 1, titles: q,
    prop: 'pageimages', piprop: 'thumbnail|name', pithumbsize: THUMB, pilicense: 'free',
  })}`);
  const page = d?.query?.pages?.[0];
  const t = page?.thumbnail;
  if (!t?.source) return [];
  return [{ thumb: t.source, title: page.title, credit: `Wikipedia: ${page.title}`, source: 'Wikipedia', page: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, '_'))}` }];
}

async function commonsSearch(q, limit = 10) {
  const d = await getJson(`${COMMONS}?${qs({
    action: 'query', format: 'json', formatversion: 2, generator: 'search', gsrnamespace: 6,
    gsrsearch: `filetype:bitmap ${q}`, gsrlimit: limit,
    prop: 'imageinfo', iiprop: 'url|mime|size|extmetadata', iiextmetadatafilter: 'LicenseShortName|Artist', iiurlwidth: THUMB,
  })}`);
  const pages = (d?.query?.pages || []).slice().sort((a, b) => (a.index || 0) - (b.index || 0));
  return pages.map((p) => {
    const ii = p.imageinfo?.[0];
    if (!ii?.thumburl || !/^image\/(jpeg|png|webp)$/.test(ii.mime || '')) return null;
    if (ii.width && ii.height && (ii.width / ii.height > 2.6 || ii.height / ii.width > 2.6)) return null; // skip banners and strips
    const artist = stripHtml(ii.extmetadata?.Artist?.value).slice(0, 80);
    const lic = stripHtml(ii.extmetadata?.LicenseShortName?.value);
    return { thumb: ii.thumburl, title: p.title.replace(/^File:/, ''), credit: [artist, lic].filter(Boolean).join(' · ') || 'Wikimedia Commons', source: 'Commons', page: ii.descriptionurl };
  }).filter(Boolean);
}

async function openverseSearch(q, limit = 8) {
  const d = await getJson(`${OPENVERSE}?${qs({ q, page_size: limit, mature: 'false' })}`);
  return (d?.results || []).map((r) => ({
    thumb: r.thumbnail || `${OPENVERSE}${r.id}/thumb/`,
    title: r.title || q,
    credit: [r.creator, r.license ? `CC ${String(r.license).toUpperCase()}` : ''].filter(Boolean).join(' · ') || 'Openverse',
    source: 'Openverse', page: r.foreign_landing_url || null,
  })).filter((r) => r.thumb);
}

// ─── public API ──────────────────────────────────────────────────────────────
const cache = new Map();

// hint: an optional word that pins down the meaning, like "bird" for Turkey or "dog" for Boxer.
// Wikipedia is tried as "Turkey (bird)", Commons as "Turkey bird".
async function searchPhotos(query, hint = '', { quick = false } = {}) {
  const q = String(query || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  const h = String(hint || '').replace(/[()]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30);
  if (q.length < 2) throw new PhotoError('Type what to search for.');
  const key = `${q}|${h}|${quick}`.toLowerCase();
  if (cache.has(key)) return cache.get(key);
  const results = [];
  const errors = [];
  const add = (list) => { for (const r of list) if (!results.some((x) => x.thumb === r.thumb)) results.push(r); };
  if (h) { try { add(await wikipediaLead(`${q} (${h})`)); } catch (e) { errors.push(e); } }
  if (!results.length) { try { add(await wikipediaLead(q)); } catch (e) { errors.push(e); } }
  if (!(quick && results.length)) { try { add(await commonsSearch(h ? `${q} ${h}` : q)); } catch (e) { errors.push(e); } }
  if (results.length < (quick ? 1 : 4)) {
    try { add(await openverseSearch(h ? `${q} ${h}` : q)); } catch (e) { errors.push(e); }
  }
  if (!results.length && errors.length) throw errors[0] instanceof PhotoError ? errors[0] : new PhotoError("Couldn't reach the photo sites. Try again in a minute.");
  const out = results.slice(0, 12);
  if (cache.size > 500) cache.clear();
  cache.set(key, out);
  return out;
}

// Download a chosen photo (server side) and hand back the bytes for the database.
async function fetchPhoto(url) {
  let u;
  try { u = new URL(url); } catch { throw new PhotoError('That photo link is broken.'); }
  if (!['https:', 'http:'].includes(u.protocol) || !IMPORT_HOSTS.has(u.hostname) || (u.protocol === 'http:' && !process.env.HOTSEAT_PHOTO_HOSTS)) {
    throw new PhotoError('Photos can only come from the photo search.');
  }
  return queued(async () => {
    const res = await fetch(u, { headers: { 'User-Agent': UA }, redirect: 'follow', signal: AbortSignal.timeout(15000) });
    if (res.status === 429) throw new PhotoError('Wikimedia says too many requests right now. Wait a minute and try again.');
    if (!res.ok) throw new PhotoError(`Couldn't download that photo (${res.status}).`);
    const finalHost = new URL(res.url).hostname;
    if (!IMPORT_HOSTS.has(finalHost) && !finalHost.endsWith('.staticflickr.com')) throw new PhotoError('That photo moved somewhere unexpected.');
    const mime = (res.headers.get('content-type') || '').split(';')[0].trim();
    if (!/^image\/(jpeg|png|webp)$/.test(mime)) throw new PhotoError('That file is not a JPG, PNG or WebP picture.');
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 3 * 1024 * 1024) throw new PhotoError('That photo is too big.');
    return { mime, data: buf };
  });
}

module.exports = { searchPhotos, fetchPhoto, PhotoError };
