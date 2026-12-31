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

const crypto = require('crypto');
const TEST_HOSTS = (process.env.HOTSEAT_PHOTO_HOSTS || '').split(',').filter(Boolean); // tests only (allows http://localhost)
// photo sites a link may point at directly (anything the search itself returned is trusted too)
const TRUSTED = [/(^|\.)wikimedia\.org$/, /(^|\.)wikipedia\.org$/, /(^|\.)openverse\.org$/, /(^|\.)openverse\.engineering$/, /(^|\.)staticflickr\.com$/];
const trustedHost = (h) => TEST_HOSTS.includes(h) || TRUSTED.some((re) => re.test(h));
const privateHost = (h) => !TEST_HOSTS.includes(h) && (/^(localhost|0\.0\.0\.0|\[?::1\]?)$/i.test(h) || /^(127|10)\./.test(h) || /^192\.168\./.test(h) || /^169\.254\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h) || h.endsWith('.internal') || h.endsWith('.local'));

// "//host/x.jpg" and "http://" links → https (tests may keep http for localhost)
function normalize(raw) {
  let s = String(raw || '').trim();
  if (s.startsWith('//')) s = (TEST_HOSTS.includes(s.slice(2).split(/[/:]/)[0]) ? 'http:' : 'https:') + s;
  let u;
  try { u = new URL(s); } catch { return null; }
  if (u.protocol === 'http:' && !TEST_HOSTS.includes(u.hostname)) u.protocol = 'https:';
  if (!['https:', 'http:'].includes(u.protocol)) return null;
  return u;
}

// every result the search hands out gets an id; tapping it imports exactly that photo
const issued = new Map();
function issue(r) {
  const id = crypto.randomBytes(8).toString('hex');
  issued.set(id, r.thumb);
  if (issued.size > 5000) issued.delete(issued.keys().next().value);
  return { ...r, id };
}

class PhotoError extends Error {}
function tooMany(res) {
  const e = new PhotoError('Wikimedia says too many requests right now. Wait a minute and try again.');
  e.busy = true;
  e.retryAfter = Number(res.headers.get('retry-after')) || 0; // seconds
  return e;
}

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
    let res;
    try {
      res = await fetch(url, { headers: { 'User-Agent': UA, 'Api-User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(12000) });
    } catch (e) {
      console.warn('[photos] search request failed:', e.message);
      throw new PhotoError("Couldn't reach the photo sites. Try again in a minute.");
    }
    if (res.status === 429) throw tooMany(res);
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

// Lead photos for up to 50 articles in one request: { asked title → photo result }.
async function leadPhotos(titles) {
  const d = await getJson(`${WIKI}?${qs({
    action: 'query', format: 'json', formatversion: 2, redirects: 1, titles: titles.join('|'),
    prop: 'pageimages', piprop: 'thumbnail|name', pithumbsize: THUMB, pilicense: 'free', pilimit: 50,
  })}`);
  const step = new Map([...(d?.query?.normalized || []), ...(d?.query?.redirects || [])].map((r) => [r.from, r.to]));
  const pages = new Map((d?.query?.pages || []).map((p) => [p.title, p]));
  const out = new Map();
  for (const asked of titles) {
    let t = asked;
    for (let i = 0; i < 4 && step.has(t); i++) t = step.get(t);
    const thumb = normalize(pages.get(t)?.thumbnail?.source)?.toString();
    if (thumb) out.set(asked, issue({ thumb, title: t, credit: `Wikipedia: ${t}`, source: 'Wikipedia' }));
  }
  return out;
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
  const add = (list) => {
    for (const r of list) {
      const u = normalize(r.thumb);
      if (!u) continue;
      const thumb = u.toString();
      // a sharper copy for the big preview (Wikimedia's standard 960px size; the page falls back if it's missing)
      const large = /\/500px-/.test(thumb) ? thumb.replace('/500px-', '/960px-') : thumb;
      if (!results.some((x) => x.thumb === thumb)) results.push({ ...r, thumb, large });
    }
  };
  if (h) { try { add(await wikipediaLead(`${q} (${h})`)); } catch (e) { errors.push(e); } }
  if (!results.length) { try { add(await wikipediaLead(q)); } catch (e) { errors.push(e); } }
  if (!(quick && results.length)) { try { add(await commonsSearch(h ? `${q} ${h}` : q)); } catch (e) { errors.push(e); } }
  if (results.length < (quick ? 1 : 4)) {
    try { add(await openverseSearch(h ? `${q} ${h}` : q)); } catch (e) { errors.push(e); }
  }
  if (!results.length && errors.some((e) => e.busy)) throw errors.find((e) => e.busy);
  if (!results.length && errors.length) throw errors[0] instanceof PhotoError ? errors[0] : new PhotoError("Couldn't reach the photo sites. Try again in a minute.");
  const out = results.slice(0, 12).map(issue);
  if (cache.size > 500) cache.clear();
  cache.set(key, out);
  return out;
}

// Download a chosen photo (server side) and hand back the bytes for the database.
// `ref` is the id of a search result (preferred) or a direct link to a trusted photo site.
async function fetchPhoto(ref) {
  const fromSearch = issued.get(String(ref || ''));
  const u = normalize(fromSearch || ref);
  if (!u || privateHost(u.hostname) || (!fromSearch && !trustedHost(u.hostname))) {
    console.warn('[photos] refused', String(ref).slice(0, 200));
    throw new PhotoError('That photo link expired. Search again and tap the photo.');
  }
  return queued(async () => {
    let res;
    try {
      res = await fetch(u, { headers: { 'User-Agent': UA }, redirect: 'follow', signal: AbortSignal.timeout(15000) });
    } catch (e) {
      console.warn('[photos] download failed:', e.message, u.toString().slice(0, 200));
      throw new PhotoError("Couldn't download that photo. Try another one.");
    }
    if (res.status === 429) throw tooMany(res);
    if (!res.ok) {
      console.warn('[photos] download failed', res.status, u.toString().slice(0, 200));
      throw new PhotoError(`Couldn't download that photo (${res.status}). Try another one.`);
    }
    if (privateHost(new URL(res.url).hostname)) throw new PhotoError('That photo moved somewhere unexpected.');
    const mime = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (!/^image\/(jpeg|png|webp)$/.test(mime)) throw new PhotoError('That file is not a JPG, PNG or WebP picture. Try another one.');
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 3 * 1024 * 1024) throw new PhotoError('That photo is too big. Try another one.');
    return { mime, data: buf };
  });
}

module.exports = { searchPhotos, fetchPhoto, leadPhotos, PhotoError };
