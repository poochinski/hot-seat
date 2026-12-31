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
const TRUSTED = [/(^|\.)wikimedia\.org$/, /(^|\.)wikipedia\.org$/, /(^|\.)openverse\.org$/, /(^|\.)openverse\.engineering$/, /(^|\.)staticflickr\.com$/, /(^|\.)pexels\.com$/, /(^|\.)pixabay\.com$/];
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
  issued.set(id, r.save || r.thumb); // the copy that gets saved
  if (issued.size > 5000) issued.delete(issued.keys().next().value);
  return { ...r, id };
}

class PhotoError extends Error {}
function tooMany(res) {
  const e = new PhotoError('The photo site says too many requests right now. Wait a minute and try again.');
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

async function getJson(url, headers = {}) {
  return queued(async () => {
    let res;
    try {
      res = await fetch(url, { headers: { 'User-Agent': UA, 'Api-User-Agent': UA, Accept: 'application/json', ...headers }, signal: AbortSignal.timeout(12000) });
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

// ─── telling plain photos from old art ───────────────────────────────────────
const ART = /\b(paintings?|painted|drawings?|engravings?|etchings?|lithographs?|woodcuts?|illustrations?|illuminat\w+|manuscripts?|miniatures?|frescos?|frescoes|watercolou?rs?|sketch(es)?|sculptures?|statues?|reliefs?|tapestr\w+|posters?|postcards?|stamps?|coins?|cartoons?|caricatures?|diagrams?|logos?|icons?|maps?|coats? of arms|advertisements?|sheet music|art of|PD[- ](old|art)\w*|author died more than|(1\d|\d)(st|nd|rd|th)[- ]century)\b/i;
const stem = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/(ies)$/, 'y').replace(/([^s])s$/, '$1');
const wordsOf = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^A-Za-z0-9]+/).map(stem).filter((w) => w.length > 1);
const mentions = (text, q) => { const have = new Set(wordsOf(text)); return wordsOf(q).every((w) => have.has(w)); };

// Old art, scans, maps and the like. Words you actually searched for don't count ("maple leaf icon").
function isArt(meta, title, q) {
  const asked = new Set(wordsOf(q));
  const text = `${title} | ${stripHtml(meta?.Categories?.value)}`.replace(/[_|]/g, ' . ');
  for (const m of text.matchAll(new RegExp(ART, 'gi'))) if (!wordsOf(m[0]).some((w) => asked.has(w))) return true;
  const year = /\b(1[0-9]{3}|20\d\d)\b/.exec(stripHtml(meta?.DateTimeOriginal?.value));
  return !!year && Number(year[1]) < 1960;
}

// Higher = more like a plain, clear photo of the thing itself.
function plainness(meta, title, q) {
  const cats = stripHtml(meta?.Categories?.value).split('|').map((c) => c.trim());
  const all = cats.join(' ');
  let n = 0;
  if (mentions(title, q)) n += 3;
  if (cats.some((c) => wordsOf(c).join(' ') === wordsOf(q).join(' '))) n += 3;
  if (/white background|cut-?outs?|isolated|transparent background/i.test(all + title)) n += 4;
  if (/(quality|featured|valued) (images|pictures)/i.test(all)) n += 2;
  if (/museum|collection|exhibit|historic|antique|archaeolog/i.test(all + title)) n -= 4;
  if (/people|\bmen\b|women|portrait|musicians|players|parade|festival|soldier|regiment|band|wedding|events?|protest/i.test(all)) n -= 2;
  return n;
}

// ─── sources ─────────────────────────────────────────────────────────────────
async function wikipediaLead(q) {
  return [...(await leadPhotos([q])).values()];
}

// Lead photos for up to 50 articles in one request: { asked title → photo result }.
async function leadPhotos(titles) {
  const d = await getJson(`${WIKI}?${qs({
    action: 'query', format: 'json', formatversion: 2, redirects: 1, titles: titles.join('|'),
    prop: 'pageimages', piprop: 'thumbnail|name', pithumbsize: THUMB, pilicense: 'free', pilimit: 50,
  })}`);
  const step = new Map([...(d?.query?.normalized || []), ...(d?.query?.redirects || [])].map((r) => [r.from, r.to]));
  const pages = new Map((d?.query?.pages || []).map((p) => [p.title, p]));
  // look up each photo's categories and date, to skip articles that lead with a painting
  const files = [...new Set([...pages.values()].map((p) => p.pageimage && `File:${p.pageimage.replace(/_/g, ' ')}`).filter(Boolean))];
  const meta = new Map();
  if (files.length) {
    const c = await getJson(`${COMMONS}?${qs({
      action: 'query', format: 'json', formatversion: 2, titles: files.join('|'),
      prop: 'imageinfo', iiprop: 'extmetadata', iiextmetadatafilter: 'Categories|DateTimeOriginal',
    })}`);
    for (const p of c?.query?.pages || []) meta.set(p.title, p.imageinfo?.[0]?.extmetadata);
  }
  const out = new Map();
  out.art = new Set(); // articles whose photo is a painting, map, etc.
  for (const asked of titles) {
    let t = asked;
    for (let i = 0; i < 4 && step.has(t); i++) t = step.get(t);
    const thumb = normalize(pages.get(t)?.thumbnail?.source)?.toString();
    const file = `File:${String(pages.get(t)?.pageimage || '').replace(/_/g, ' ')}`;
    if (thumb && isArt(meta.get(file), file, asked)) { out.art.add(asked); continue; }
    if (thumb) out.set(asked, issue({ thumb, title: t, credit: `Wikipedia: ${t}`, source: 'Wikipedia' }));
  }
  return out;
}

const NOT_ART = ['painting', 'drawing', 'engraving', 'lithograph', 'illustration', 'manuscript', 'woodcut', 'etching'];
async function commonsSearch(q, about = q) {
  const asked = new Set(wordsOf(q));
  const minus = NOT_ART.filter((w) => !asked.has(stem(w))).map((w) => `-${w}`).join(' ');
  const d = await getJson(`${COMMONS}?${qs({
    action: 'query', format: 'json', formatversion: 2, generator: 'search', gsrnamespace: 6,
    gsrsearch: `filetype:bitmap ${q} ${minus}`, gsrlimit: 40,
    prop: 'imageinfo', iiprop: 'url|mime|size|extmetadata', iiextmetadatafilter: 'LicenseShortName|Artist|Categories|DateTimeOriginal', iiurlwidth: THUMB,
  })}`);
  const pages = (d?.query?.pages || []).slice().sort((a, b) => (a.index || 0) - (b.index || 0));
  return pages.map((p, i) => {
    const ii = p.imageinfo?.[0];
    if (!ii?.thumburl || !/^image\/(jpeg|png|webp)$/.test(ii.mime || '')) return null;
    if (ii.width && ii.height && (ii.width / ii.height > 2.6 || ii.height / ii.width > 2.6)) return null; // skip banners and strips
    if (isArt(ii.extmetadata, p.title, q)) return null;
    const artist = stripHtml(ii.extmetadata?.Artist?.value).slice(0, 80);
    const lic = stripHtml(ii.extmetadata?.LicenseShortName?.value);
    return { rank: plainness(ii.extmetadata, p.title, about) - i * 0.12, thumb: ii.thumburl, title: p.title.replace(/^File:/, ''), credit: [artist, lic].filter(Boolean).join(' · ') || 'Wikimedia Commons', source: 'Commons', page: ii.descriptionurl };
  }).filter(Boolean).sort((a, b) => b.rank - a.rank).slice(0, 10);
}

// Flickr and StockSnap photos only (Openverse also carries museum collections)
async function openverseSearch(q, about = q) {
  const d = await getJson(`${OPENVERSE}?${qs({ q, page_size: 20, source: 'flickr,stocksnap' })}`);
  return (d?.results || []).filter((r) => mentions(r.title, about)).slice(0, 6).map((r) => ({
    thumb: r.thumbnail || `${OPENVERSE}${r.id}/thumb/`,
    title: r.title || q,
    credit: [r.creator, r.license ? `CC ${String(r.license).toUpperCase()}` : ''].filter(Boolean).join(' · ') || 'Openverse',
    source: 'Flickr', page: r.foreign_landing_url || null,
  })).filter((r) => r.thumb);
}

// Pexels: plain stock photos. Needs a free key in the PEXELS_API_KEY variable.
const PEXELS = process.env.HOTSEAT_PEXELS_API || 'https://api.pexels.com/v1/search';
const pexelsKey = () => String(process.env.PEXELS_API_KEY || '').trim();
const pexelsOn = () => !!pexelsKey();
async function pexelsSearch(q, about = q) {
  if (!pexelsOn()) return [];
  const d = await getJson(`${PEXELS}?${qs({ query: q, per_page: 15 })}`, { Authorization: pexelsKey() });
  return (d?.photos || []).map((p, i) => ({
    exact: mentions(p.alt, about), order: i,
    thumb: p.src?.medium, save: p.src?.large, large: p.src?.large2x || p.src?.large,
    title: p.alt || q, credit: `Photo by ${p.photographer} on Pexels`, source: 'Pexels', page: p.url,
  })).filter((r) => r.thumb && r.save).sort((a, b) => b.exact - a.exact || a.order - b.order).slice(0, 8);
}

// Pixabay: more plain stock photos. Needs a free key in the PIXABAY_API_KEY variable. Only used
// when a person is searching, since Pixabay doesn't want bulk automatic downloads.
const PIXABAY = process.env.HOTSEAT_PIXABAY_API || 'https://pixabay.com/api/';
const pixabayKey = () => String(process.env.PIXABAY_API_KEY || '').trim();
const pixabayOn = () => !!pixabayKey();
async function pixabaySearch(q, about = q) {
  if (!pixabayOn()) return [];
  const d = await getJson(`${PIXABAY}?${qs({ key: pixabayKey(), q, image_type: 'photo', safesearch: 'true', per_page: 15 })}`);
  return (d?.hits || []).map((p, i) => ({
    exact: mentions(p.tags, about), order: i,
    thumb: p.webformatURL, large: p.largeImageURL || p.webformatURL,
    title: p.tags || q, credit: `Photo by ${p.user} on Pixabay`, source: 'Pixabay', page: p.pageURL,
  })).filter((r) => r.thumb).sort((a, b) => b.exact - a.exact || a.order - b.order).slice(0, 8);
}

// ─── public API ──────────────────────────────────────────────────────────────
const cache = new Map();

// hint: an optional word that pins down the meaning, like "bird" for Turkey or "dog" for Boxer.
// Wikipedia is tried as "Turkey (bird)", Commons as "Turkey bird".
async function searchPhotos(query, hint = '', { quick = false, auto = false } = {}) {
  const q = String(query || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  const h = String(hint || '').replace(/[()]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30);
  if (q.length < 2) throw new PhotoError('Type what to search for.');
  const key = `${q}|${h}|${quick}|${auto}`.toLowerCase();
  if (cache.has(key)) return cache.get(key);
  const results = [];
  const errors = [];
  const add = (list) => {
    for (const r of list) {
      const u = normalize(r.thumb);
      if (!u) continue;
      const thumb = u.toString();
      // a sharper copy for the big preview (Wikimedia's standard 960px size; the page falls back if it's missing)
      const large = r.large ? r.large : /\/500px-/.test(thumb) ? thumb.replace('/500px-', '/960px-') : thumb;
      if (!results.some((x) => x.thumb === thumb)) results.push({ ...r, thumb, large, save: normalize(r.save)?.toString() });
    }
  };
  const both = h ? `${q} ${h}` : q;
  const attempt = async (fn) => { try { const r = await fn(); add(r); return r; } catch (e) { errors.push(e); return []; } };
  // Pexels first when its caption names the thing; loosely related stock photos go last
  let stock = [];
  try { stock = await pexelsSearch(both, q); } catch (e) { errors.push(e); console.warn('[photos] Pexels:', e.message); }
  if (!auto && !(quick && stock.some((r) => r.exact))) {
    try { stock = [...stock, ...await pixabaySearch(both, q)]; } catch (e) { errors.push(e); console.warn('[photos] Pixabay:', e.message); }
  }
  add(stock.filter((r) => r.exact));
  if (!(quick && results.length)) {
    const lead = h ? await attempt(() => wikipediaLead(`${q} (${h})`)) : [];
    if (!lead.length) await attempt(() => wikipediaLead(q));
  }
  if (!(quick && results.length)) {
    const found = await attempt(() => commonsSearch(both, q));
    if (h && found.length < (quick ? 1 : 4)) await attempt(() => commonsSearch(q)); // the extra word was too narrow
  }
  if (results.length < (quick ? 1 : 12)) await attempt(() => openverseSearch(both, q));
  add(stock.filter((r) => !r.exact));
  if (!results.length && errors.some((e) => e.busy)) throw errors.find((e) => e.busy);
  if (!results.length && errors.length) throw errors[0] instanceof PhotoError ? errors[0] : new PhotoError("Couldn't reach the photo sites. Try again in a minute.");
  const out = results.slice(0, 24).map(issue);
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

module.exports = { searchPhotos, fetchPhoto, leadPhotos, pexelsOn, pixabayOn, PhotoError };
