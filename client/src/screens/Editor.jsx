import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { socket } from '../socket';
import { FoPicture, DeckIcon } from '../components/ui';

// Question editor: add, change, switch off or delete Spin Trivia questions and
// Team Huddle lists. Everything saves to the server's database right away, and
// the game uses the change the next time it picks a question.

const PAGE = 60;
const TIMERS = [[0, 'Game default'], [60, '60 seconds'], [90, '90 seconds'], [120, '2 minutes'], [150, '2½ minutes'], [180, '3 minutes']];
const keyOf = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');

function upsert(list, { item, removed }) {
  if (removed != null) return list.filter((x) => String(x.id) !== String(removed));
  return list.some((x) => String(x.id) === String(item.id)) ? list.map((x) => (String(x.id) === String(item.id) ? item : x)) : [...list, item];
}

function emitAck(event, payload) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve({ ok: false, error: "The server didn't answer. Check the connection and try again." }), event.startsWith('editor:photo') ? 40000 : 8000);
    socket.emit(event, payload, (res) => { clearTimeout(timer); resolve(res || { ok: false, error: 'No answer from the server.' }); });
  });
}

export default function Editor() {
  const [data, setData] = useState(null);
  const [connected, setConnected] = useState(socket.connected);
  const [tab, setTab] = useState('trivia');

  useEffect(() => {
    const get = () => socket.emit('editor:get');
    const onConnect = () => { setConnected(true); get(); };
    const onDisconnect = () => setConnected(false);
    const onData = (d) => setData(d);
    const onTrivia = (msg) => setData((d) => d && { ...d, trivia: upsert(d.trivia, msg) });
    const onHuddle = (msg) => setData((d) => d && { ...d, huddle: upsert(d.huddle, msg) });
    const onDeck = (msg) => setData((d) => d && { ...d, decks: upsert(d.decks, msg) });
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('editor:data', onData);
    socket.on('editor:trivia', onTrivia);
    socket.on('editor:huddle', onHuddle);
    socket.on('editor:deck', onDeck);
    setConnected(socket.connected);
    if (socket.connected) get();
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('editor:data', onData);
      socket.off('editor:trivia', onTrivia);
      socket.off('editor:huddle', onHuddle);
      socket.off('editor:deck', onDeck);
    };
  }, []);

  return (
    <div className="pt-bg ed">
      <header className="ed-head">
        <Link to="/" className="ed-back">← Home</Link>
        <div className="pc ed-title">HOT SEAT <span>· Question editor</span></div>
        {!connected && <span className="pill quiet ed-status">Reconnecting…</span>}
      </header>
      {data && <ModeBanner data={data} />}
      <div className="ed-tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'trivia'} className={`ed-tab ${tab === 'trivia' ? 'on' : ''}`} onClick={() => setTab('trivia')}>
          Spin Trivia {data && <span>{data.trivia.length}</span>}
        </button>
        <button role="tab" aria-selected={tab === 'huddle'} className={`ed-tab ${tab === 'huddle' ? 'on' : ''}`} onClick={() => setTab('huddle')}>
          Team Huddle {data && <span>{data.huddle.length}</span>}
        </button>
        <button role="tab" aria-selected={tab === 'faceoff'} className={`ed-tab ${tab === 'faceoff' ? 'on' : ''}`} onClick={() => setTab('faceoff')}>
          Face-Off {data && <span>{data.decks.length}</span>}
        </button>
      </div>
      {!data ? <div className="muted ed-loading">Loading questions…</div>
        : tab === 'trivia' ? <TriviaTab data={data} /> : tab === 'huddle' ? <HuddleTab data={data} /> : <DecksTab data={data} />}
    </div>
  );
}

function ModeBanner({ data }) {
  if (data.problem) return <div className="ed-banner bad">{data.problem}</div>;
  if (data.mode === 'postgres') return null;
  if (data.mode === 'file') {
    return <div className="ed-banner warn">Saving to a file on the server. On Railway that file is wiped on every redeploy. Add a Postgres database to the project so edits stick (see the README).</div>;
  }
  return <div className="ed-banner bad">Not saving anywhere: edits last until the server restarts.</div>;
}

// ─── Spin Trivia ──────────────────────────────────────────────────────────────
function TriviaTab({ data }) {
  const { trivia, decades, topics } = data;
  const [search, setSearch] = useState('');
  const [decade, setDecade] = useState('');
  const [topic, setTopic] = useState('');
  const [status, setStatus] = useState('');
  const [shown, setShown] = useState(PAGE);
  const [editing, setEditing] = useState(null);

  const counts = useMemo(() => {
    const c = {};
    for (const q of trivia) if (q.enabled) c[q.d + '|' + q.t] = (c[q.d + '|' + q.t] || 0) + 1;
    return c;
  }, [trivia]);

  const list = useMemo(() => {
    const s = search.trim().toLowerCase();
    const rank = (q) => decades.indexOf(q.d) * 10 + topics.indexOf(q.t);
    return trivia
      .filter((q) => (!decade || q.d === decade) && (!topic || q.t === topic))
      .filter((q) => !status || (status === 'on' ? q.enabled : !q.enabled))
      .filter((q) => !s || q.q.toLowerCase().includes(s) || q.a.some((a) => a.toLowerCase().includes(s)))
      .sort((a, b) => rank(a) - rank(b) || String(a.q).localeCompare(String(b.q)));
  }, [trivia, search, decade, topic, status, decades, topics]);

  useEffect(() => setShown(PAGE), [search, decade, topic, status]);

  const onCount = trivia.filter((q) => q.enabled).length;
  const pickCell = (d, t) => {
    if (decade === d && topic === t) { setDecade(''); setTopic(''); } else { setDecade(d); setTopic(t); }
  };

  return (
    <div className="ed-body">
      <div className="card ed-grid-card">
        <div className="ed-grid-head">
          <strong>{onCount} questions in the game</strong>
          <span className="tiny">Tap a box to see those questions. Red means none yet.</span>
        </div>
        <div className="ed-grid-scroll">
          <table className="ed-grid">
            <thead><tr><th />{topics.map((t) => <th key={t}>{t}</th>)}</tr></thead>
            <tbody>
              {decades.map((d) => (
                <tr key={d}>
                  <th>{d}</th>
                  {topics.map((t) => {
                    const n = counts[d + '|' + t] || 0;
                    const sel = decade === d && topic === t;
                    return (
                      <td key={t}>
                        <button className={`ed-cell ${n === 0 ? 'zero' : n < 4 ? 'low' : ''} ${sel ? 'sel' : ''}`} onClick={() => pickCell(d, t)} aria-label={`${d} ${t}: ${n} questions`}>{n}</button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="ed-filters">
        <input className="field ed-search" type="search" placeholder="Search questions and answers" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="field" value={decade} onChange={(e) => setDecade(e.target.value)} aria-label="Decade">
          <option value="">All decades</option>
          {decades.map((d) => <option key={d}>{d}</option>)}
        </select>
        <select className="field" value={topic} onChange={(e) => setTopic(e.target.value)} aria-label="Topic">
          <option value="">All topics</option>
          {topics.map((t) => <option key={t}>{t}</option>)}
        </select>
        <select className="field" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="In the game">
          <option value="">On and off</option>
          <option value="on">In the game</option>
          <option value="off">Switched off</option>
        </select>
        <button className="btn primary" onClick={() => setEditing({ d: decade || decades[3], t: topic || topics[0], q: '', a: ['', '', '', ''], f: '', enabled: true })}>+ New question</button>
      </div>

      <div className="tiny ed-count">{list.length === trivia.length ? `${list.length} questions` : `${list.length} of ${trivia.length} questions`}</div>
      <div className="ed-list">
        {list.slice(0, shown).map((q) => <TriviaRow key={q.id} q={q} onEdit={() => setEditing(q)} />)}
        {list.length === 0 && <div className="card muted">No questions match. Try clearing the filters, or add one.</div>}
      </div>
      {list.length > shown && <button className="btn ed-more" onClick={() => setShown((n) => n + PAGE)}>Show more ({list.length - shown} left)</button>}
      {editing && <TriviaForm data={data} initial={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function Toggle({ on, onChange, label }) {
  return (
    <button className={`ed-toggle ${on ? 'on' : ''}`} role="switch" aria-checked={on} aria-label={label} onClick={onChange}>
      <span className="knob" /><span className="txt">{on ? 'On' : 'Off'}</span>
    </button>
  );
}

function TriviaRow({ q, onEdit }) {
  const [busy, setBusy] = useState(false);
  const flip = async () => {
    setBusy(true);
    const res = await emitAck('editor:saveTrivia', { ...q, enabled: !q.enabled });
    setBusy(false);
    if (!res.ok) window.alert(res.error);
  };
  return (
    <div className={`card ed-row ${q.enabled ? '' : 'off'}`}>
      <div className="ed-row-main" onClick={onEdit} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onEdit()}>
        <div className="ed-chips"><span className="ed-chip">{q.d}</span><span className="ed-chip">{q.t}</span>{q.source === 'Editor' && <span className="ed-chip new">Added here</span>}</div>
        <div className="ed-q">{q.q}</div>
        <div className="ed-a"><span className="right">✓ {q.a[0]}</span><span className="wrong">{q.a.slice(1).join(' · ')}</span></div>
      </div>
      <div className="ed-row-side">
        <Toggle on={q.enabled} onChange={busy ? undefined : flip} label="In the game" />
        <button className="btn small" onClick={onEdit}>Edit</button>
      </div>
    </div>
  );
}

function Sheet({ title, children, onClose, wide }) {
  useEffect(() => {
    // Escape closes only the top window (not this one while the photo search or preview is open)
    const onKey = (e) => e.key === 'Escape' && !document.querySelector('.ed-sheet-wrap.top, .ed-preview') && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);
  return (
    <div className="ed-sheet-wrap" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`ed-sheet ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="ed-sheet-head"><strong className="pc">{title}</strong><button className="btn small ghost" onClick={onClose} aria-label="Close">✕</button></div>
        {children}
      </div>
    </div>
  );
}

function FormButtons({ isNew, saving, onSave, onDelete, onClose, what }) {
  return (
    <div className="ed-form-buttons">
      {!isNew && <button className="btn red small" disabled={saving} onClick={() => window.confirm(`Delete this ${what} for good?`) && onDelete()}>Delete</button>}
      <span style={{ flex: 1 }} />
      <button className="btn ghost" disabled={saving} onClick={onClose}>Cancel</button>
      <button className="btn primary" disabled={saving} onClick={onSave}>{saving ? 'Saving…' : 'Save'}</button>
    </div>
  );
}

function TriviaForm({ data, initial, onClose }) {
  const isNew = initial.id == null;
  const [f, setF] = useState({ ...initial, a: [...initial.a], f: initial.f || '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const setA = (i, v) => setF((x) => ({ ...x, a: x.a.map((y, j) => (j === i ? v : y)) }));

  const dup = useMemo(() => {
    const k = keyOf(f.q);
    return k.length > 10 && data.trivia.some((q) => keyOf(q.q) === k && String(q.id) !== String(initial.id));
  }, [f.q, data.trivia, initial.id]);

  const save = async () => {
    setSaving(true);
    setError('');
    const res = await emitAck('editor:saveTrivia', f);
    setSaving(false);
    if (res.ok) onClose(); else setError(res.error);
  };
  const remove = async () => {
    setSaving(true);
    const res = await emitAck('editor:deleteTrivia', { id: initial.id });
    setSaving(false);
    if (res.ok) onClose(); else setError(res.error);
  };

  return (
    <Sheet title={isNew ? 'New question' : 'Edit question'} onClose={onClose}>
      <div className="ed-form">
        <div className="ed-two">
          <label>Decade
            <select className="field" value={f.d} onChange={(e) => set('d', e.target.value)}>{data.decades.map((d) => <option key={d}>{d}</option>)}</select>
          </label>
          <label>Topic
            <select className="field" value={f.t} onChange={(e) => set('t', e.target.value)}>{data.topics.map((t) => <option key={t}>{t}</option>)}</select>
          </label>
        </div>
        <label>Question
          <textarea className="field" rows={3} maxLength={300} value={f.q} onChange={(e) => set('q', e.target.value)} placeholder="Which band sang 'Hey Jude'?" autoFocus={isNew} />
        </label>
        {dup && <div className="ed-warn">This question is already in the list.</div>}
        <label className="right">Right answer
          <input className="field" maxLength={120} value={f.a[0]} onChange={(e) => setA(0, e.target.value)} placeholder="The Beatles" />
        </label>
        <div className="ed-wrongs">
          {[1, 2, 3].map((i) => (
            <label key={i}>Wrong answer {i}
              <input className="field" maxLength={120} value={f.a[i]} onChange={(e) => setA(i, e.target.value)} />
            </label>
          ))}
        </div>
        <label>Fun fact <span className="tiny">(optional, shown after the answer)</span>
          <textarea className="field" rows={2} maxLength={300} value={f.f} onChange={(e) => set('f', e.target.value)} />
        </label>
        <label className="ed-check"><input type="checkbox" checked={f.enabled} onChange={(e) => set('enabled', e.target.checked)} /> In the game</label>
        <div className="tiny">The game shuffles the answers, so the right one won't always be first.</div>
        {error && <div className="ed-error" role="alert">{error}</div>}
        <FormButtons isNew={isNew} saving={saving} onSave={save} onDelete={remove} onClose={onClose} what="question" />
      </div>
    </Sheet>
  );
}

// ─── Team Huddle ──────────────────────────────────────────────────────────────
const answersToText = (answers) => answers.map((x) => [x.a, ...(x.alias || [])].join(' / ')).join('\n');
const textToAnswers = (text) => text.split('\n').map((line) => line.split(/\s+\/\s+/).map((s) => s.trim()).filter(Boolean))
  .filter((parts) => parts.length).map(([a, ...alias]) => ({ a, alias }));

function HuddleTab({ data }) {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const list = useMemo(() => {
    const s = search.trim().toLowerCase();
    return data.huddle.filter((h) => !s || h.prompt.toLowerCase().includes(s) || h.answers.some((a) => a.a.toLowerCase().includes(s)));
  }, [data.huddle, search]);

  return (
    <div className="ed-body">
      <div className="ed-filters">
        <input className="field ed-search" type="search" placeholder="Search lists and answers" value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="btn primary" onClick={() => setEditing({ d: data.decades[3], t: data.topics[0], prompt: '', answers: [], secs: null, enabled: true })}>+ New list</button>
      </div>
      <div className="tiny ed-count">{data.huddle.filter((h) => h.enabled).length} lists in the game</div>
      <div className="ed-list">
        {list.map((h) => <HuddleRow key={h.id} h={h} onEdit={() => setEditing(h)} />)}
        {list.length === 0 && <div className="card muted">No lists match.</div>}
      </div>
      {editing && <HuddleForm data={data} initial={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function HuddleRow({ h, onEdit }) {
  const [busy, setBusy] = useState(false);
  const flip = async () => {
    setBusy(true);
    const res = await emitAck('editor:saveHuddle', { ...h, enabled: !h.enabled });
    setBusy(false);
    if (!res.ok) window.alert(res.error);
  };
  return (
    <div className={`card ed-row ${h.enabled ? '' : 'off'}`}>
      <div className="ed-row-main" onClick={onEdit} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onEdit()}>
        <div className="ed-chips"><span className="ed-chip">{h.d}</span><span className="ed-chip">{h.t}</span><span className="ed-chip">{h.answers.length} answers</span>{h.secs && <span className="ed-chip">{h.secs}s</span>}</div>
        <div className="ed-q">{h.prompt}</div>
        <div className="ed-a"><span className="wrong">{h.answers.slice(0, 8).map((a) => a.a).join(' · ')}{h.answers.length > 8 ? ' …' : ''}</span></div>
      </div>
      <div className="ed-row-side">
        <Toggle on={h.enabled} onChange={busy ? undefined : flip} label="In the game" />
        <button className="btn small" onClick={onEdit}>Edit</button>
      </div>
    </div>
  );
}

function HuddleForm({ data, initial, onClose }) {
  const isNew = initial.id == null;
  const [f, setF] = useState({ ...initial, secs: initial.secs || 0 });
  const [text, setText] = useState(answersToText(initial.answers));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const parsed = useMemo(() => textToAnswers(text), [text]);

  const save = async () => {
    setSaving(true);
    setError('');
    const res = await emitAck('editor:saveHuddle', { ...f, secs: f.secs || null, answers: parsed });
    setSaving(false);
    if (res.ok) onClose(); else setError(res.error);
  };
  const remove = async () => {
    setSaving(true);
    const res = await emitAck('editor:deleteHuddle', { id: initial.id });
    setSaving(false);
    if (res.ok) onClose(); else setError(res.error);
  };

  return (
    <Sheet title={isNew ? 'New huddle list' : 'Edit huddle list'} onClose={onClose}>
      <div className="ed-form">
        <label>Prompt
          <input className="field" maxLength={160} value={f.prompt} onChange={(e) => set('prompt', e.target.value)} placeholder="Name the kids on 'The Brady Bunch'" autoFocus={isNew} />
        </label>
        <div className="ed-two">
          <label>Decade <span className="tiny">(shown on the wheel)</span>
            <select className="field" value={f.d} onChange={(e) => set('d', e.target.value)}>{data.decades.map((d) => <option key={d}>{d}</option>)}</select>
          </label>
          <label>Topic
            <select className="field" value={f.t} onChange={(e) => set('t', e.target.value)}>{data.topics.map((t) => <option key={t}>{t}</option>)}</select>
          </label>
        </div>
        <label>Timer
          <select className="field" value={f.secs} onChange={(e) => set('secs', Number(e.target.value))}>{TIMERS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </label>
        <label>Answers <span className="tiny">({parsed.length}) one per line. Other spellings that should count go after a slash with spaces around it.</span>
          <textarea className="field ed-answers" rows={12} value={text} onChange={(e) => setText(e.target.value)} placeholder={'Greg\nMarcia\nPeter / Pete\nAlice / Alice Nelson'} spellCheck={false} />
        </label>
        <div className="tiny">The game already forgives capital letters, "the", plurals and small typos, so you only need real alternatives here.</div>
        <label className="ed-check"><input type="checkbox" checked={f.enabled} onChange={(e) => set('enabled', e.target.checked)} /> In the game</label>
        {error && <div className="ed-error" role="alert">{error}</div>}
        <FormButtons isNew={isNew} saving={saving} onSave={save} onDelete={remove} onClose={onClose} what="list" />
      </div>
    </Sheet>
  );
}

// ─── Face-Off decks ───────────────────────────────────────────────────────────
// Pictures are shrunk on this device before uploading, so phone photos stay small.
async function shrinkPicture(file, max = 720) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error("That file isn't a picture this device can open."));
      i.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    const dataUrl = canvas.toDataURL(mime, 0.85);
    return { mime, data: dataUrl.split(',')[1] };
  } finally {
    URL.revokeObjectURL(url);
  }
}

const nameFromFile = (f) => f.name.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^./, (c) => c.toUpperCase());

function DecksTab({ data }) {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const list = useMemo(() => {
    const s = search.trim().toLowerCase();
    return data.decks.filter((d) => !s || d.name.toLowerCase().includes(s) || d.items.some((i) => i.n.toLowerCase().includes(s)));
  }, [data.decks, search]);
  return (
    <div className="ed-body">
      <div className="ed-filters">
        <input className="field ed-search" type="search" placeholder="Search decks and answers" value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="btn primary" onClick={() => setEditing({ name: '', items: [], enabled: true })}>+ New deck</button>
      </div>
      <div className="tiny ed-count">{data.decks.filter((d) => d.enabled).length} decks in the game. Three are offered each Face-Off; about 20 or more pictures per deck works best.</div>
      <div className="ed-decks">
        {list.map((d) => <DeckCard key={d.id} d={d} onEdit={() => setEditing(d)} />)}
        {list.length === 0 && <div className="card muted">No decks match.</div>}
      </div>
      {editing && <DeckForm data={data} initial={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function DeckCard({ d, onEdit }) {
  const waiting = d.items.filter((it) => it.find && !it.img).length;
  const toCheck = d.items.filter((it) => it.auto).length;
  const [busy, setBusy] = useState(false);
  const flip = async () => {
    setBusy(true);
    const res = await emitAck('editor:saveDeck', { ...d, enabled: !d.enabled });
    setBusy(false);
    if (!res.ok) window.alert(res.error);
  };
  return (
    <div className={`card ed-deck ${d.enabled ? '' : 'off'}`}>
      <button className="ed-deck-main" onClick={onEdit}>
        <DeckIcon icon={d.icon} size={54} />
        <span className="ed-deck-name">{d.name}</span>
        <span className="tiny">{d.items.length - waiting} {d.kind === 'text' ? 'clues' : 'pictures'}</span>
        {waiting > 0 && <span className="ed-chip">{waiting} waiting for a photo</span>}
        {toCheck > 0 && <span className="ed-chip new">{toCheck} new to check</span>}
      </button>
      <div className="ed-deck-side">
        <Toggle on={d.enabled} onChange={busy ? undefined : flip} label="In the game" />
        <button className="btn small" onClick={onEdit}>Edit</button>
      </div>
    </div>
  );
}

let itemKey = 0;
const withKey = (it) => ({ ...it, key: ++itemKey, aliasText: (it.alias || []).join(', ') });

// The word that steers a deck's photo searches (so Turkey finds the bird, Boxer the dog).
const DECK_WORDS = [[/veg/i, 'vegetable'], [/fruit/i, 'fruit'], [/bug|insect/i, 'insect'], [/animal/i, 'animal'], [/bird/i, 'bird'], [/dog|pupp/i, 'dog'], [/\bcats?\b|kitten/i, 'cat'],
  [/dessert/i, 'dessert'], [/drink|beverage/i, 'drink'], [/spice|condiment/i, 'spice'], [/brunch|bbq|food|snack/i, 'food'], [/shoe/i, 'shoe'], [/cloth/i, 'clothing'], [/instrument/i, 'instrument'],
  [/kitchen/i, 'kitchen'], [/sport|olympic/i, 'sport'], [/transport|vehicle/i, 'vehicle'], [/medical/i, 'medical'], [/body/i, 'human'], [/bathroom/i, 'bathroom'], [/tool/i, 'tool'], [/plant|flower/i, 'plant'], [/fish/i, 'fish']];
const deckWord = (name) => (DECK_WORDS.find(([re]) => re.test(name)) || [])[1] || '';

function DeckForm({ data, initial, onClose }) {
  const live = data.decks.find((d) => String(d.id) === String(initial.id));
  const isNew = initial.id == null;
  const [name, setName] = useState(initial.name);
  const [enabled, setEnabled] = useState(initial.enabled !== false);
  const icon = initial.icon || null; // deck icons stay the 3D emoji pictures
  const [items, setItems] = useState(() => initial.items.map(withKey));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(null);
  const [picking, setPicking] = useState(null); // item key being given a photo
  const [viewing, setViewing] = useState(null); // item key shown big
  const [typedWord, setTypedWord] = useState(null); // null = use the deck's own word
  const hint = typedWord ?? deckWord(name);
  const [bulk, setBulk] = useState(null); // 'answers' | 'auto' panel
  const [answersText, setAnswersText] = useState('');
  const stopRef = useRef(false);
  const fileRef = useRef(null);
  const noPic = items.filter((it) => !it.img && !it.e && !it.find && !String(it.text || '').trim()).length;
  const waiting = items.filter((it) => it.find && !it.img).length;
  const toCheck = items.filter((it) => it.auto).length;

  // photos the server finds while this deck is open drop straight into their cards
  useEffect(() => {
    if (!live) return;
    setItems((xs) => xs.map((x) => {
      const now = x.find && !x.img && live.items.find((it) => it.n === x.n && it.img);
      return now ? { ...x, img: now.img, credit: now.credit, auto: now.auto, find: undefined } : x;
    }));
  }, [live]);

  const addAnswers = () => {
    const names = answersText.split('\n').map((x) => x.trim()).filter(Boolean);
    const have = new Set(items.map((it) => it.n.trim().toLowerCase()));
    setItems((xs) => [...xs, ...names.filter((n) => !have.has(n.toLowerCase())).map((n) => withKey({ n }))]);
    setAnswersText('');
    setBulk('auto');
  };

  // fill cards with the best photo match, one at a time (the server spaces out the requests)
  const startAll = () => {
    if (bulk === 'auto') { setBulk(null); return; }
    if (/^(flags|u\.?s\.? states|geography)$/i.test(name.trim()) && !window.confirm(`This swaps the ${name} pictures for photos of the places. Go ahead?`)) return;
    setBulk('auto');
    autoFill();
  };
  const autoFill = async () => {
    // every card that isn't a real photo yet (3D pictures and empty cards); real photos are kept
    const isPhoto = (it) => it.img && it.img.startsWith('/img/');
    const todo = items.filter((it) => it.n.trim() && !String(it.text || '').trim() && !isPhoto(it));
    if (!todo.length) { setError('Every card already has a real photo. Use Find photo on a card to swap one.'); return; }
    stopRef.current = false;
    setError('');
    const misses = [];
    for (let i = 0; i < todo.length; i++) {
      if (stopRef.current) break;
      setUploading(`Finding photo ${i + 1} of ${todo.length}: ${todo[i].n}…`);
      const res = await emitAck('editor:photoBest', { q: todo[i].n, hint });
      if (res.ok) setItem(todo[i].key, { img: res.url, credit: res.credit, e: null, auto: false });
      else {
        misses.push(todo[i].n);
        if (/too many requests/i.test(res.error)) { setError(res.error); break; }
      }
    }
    setUploading(null);
    if (misses.length && !stopRef.current) setError((e) => e || `No photo found for: ${misses.join(', ')}. Use Find photo on those cards.`);
  };

  const setItem = (key, patch) => setItems((xs) => xs.map((x) => (x.key === key ? { ...x, ...patch } : x)));
  const removeItem = (key) => setItems((xs) => xs.filter((x) => x.key !== key));

  const addFiles = async (files) => {
    const list = [...files].filter((f) => f.type.startsWith('image/'));
    for (let i = 0; i < list.length; i++) {
      setUploading(`Uploading ${i + 1} of ${list.length}…`);
      try {
        const pic = await shrinkPicture(list[i]);
        const res = await emitAck('editor:uploadImage', pic);
        if (!res.ok) throw new Error(res.error);
        setItems((xs) => [...xs, withKey({ n: nameFromFile(list[i]), img: res.url })]);
      } catch (e) {
        setError(`${list[i].name}: ${e.message}`);
      }
    }
    setUploading(null);
  };

  const replacePicture = async (key, file) => {
    if (!file) return;
    setUploading('Uploading…');
    try {
      const res = await emitAck('editor:uploadImage', await shrinkPicture(file));
      if (!res.ok) throw new Error(res.error);
      setItem(key, { img: res.url, text: null, e: null, credit: null, auto: false });
    } catch (e) {
      setError(e.message);
    }
    setUploading(null);
  };

  const save = async () => {
    setSaving(true);
    setError('');
    const payload = {
      id: initial.id, name, enabled, icon,
      items: items.map(({ n, img, text, e, aliasText, credit, find, hint: h }) => ({ n, img, text, e, credit, find, hint: h, alias: aliasText.split(',').map((a) => a.trim()).filter(Boolean) })),
    };
    const res = await emitAck('editor:saveDeck', payload);
    setSaving(false);
    if (res.ok) onClose(); else setError(res.error);
  };
  const remove = async () => {
    setSaving(true);
    const res = await emitAck('editor:deleteDeck', { id: initial.id });
    setSaving(false);
    if (res.ok) onClose(); else setError(res.error);
  };

  return (
    <Sheet title={isNew ? 'New Face-Off deck' : 'Edit Face-Off deck'} onClose={onClose} wide>
      <div className="ed-form">
        <div className="ed-two">
          <label>Deck name
            <input className="field" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} placeholder="Things in a Garage" autoFocus={isNew} />
          </label>
          <label className="ed-check" style={{ alignSelf: 'end', minHeight: 48 }}><input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} /> In the game</label>
        </div>
        <div className="ed-add-row">
          <button className="btn primary small" disabled={!!uploading} onClick={startAll}>📷 Find photos for all</button>
          <button className="btn small" disabled={!!uploading} onClick={() => setBulk(bulk === 'answers' ? null : 'answers')}>+ Paste answers</button>
          <button className="btn small" disabled={!!uploading} onClick={() => fileRef.current?.click()}>+ Upload pictures</button>
          <button className="btn small" onClick={() => setItems((xs) => [...xs, withKey({ n: '', text: '' })])}>+ Text clue</button>
          <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
          <span className="tiny">{uploading || `${items.length} items. Tap a picture to see it big.`}</span>
        </div>
        {bulk === 'answers' && (
          <div className="ed-panel">
            <label>Answers, one per line
              <textarea className="field" rows={6} value={answersText} onChange={(e) => setAnswersText(e.target.value)} placeholder={'Golden Retriever\nPoodle\nBeagle'} />
            </label>
            <div className="row" style={{ gap: 8 }}><button className="btn primary small" disabled={!answersText.trim()} onClick={addAnswers}>Add these cards</button><span className="tiny">Then find photos for them.</span></div>
          </div>
        )}
        {bulk === 'auto' && (
          <div className="ed-panel">
            <div className="tiny">Every card gets a real photo, a few seconds each. Cards that already have a real photo keep it. Swap any you don't like, or Cancel to keep the deck as it was.</div>
            <div className="row" style={{ gap: 8 }}>
              {uploading ? <button className="btn red small" onClick={() => { stopRef.current = true; }}>Stop</button>
                : <button className="btn primary small" onClick={autoFill}>Find the missing photos</button>}
            </div>
            <details className="tiny">
              <summary style={{ cursor: 'pointer' }}>Getting the wrong kind of thing?{hint ? ` (searching with "${hint}")` : ''}</summary>
              <input className="field" style={{ marginTop: 6 }} maxLength={30} value={hint} onChange={(e) => setTypedWord(e.target.value)} placeholder="Optional extra search word" aria-label="Extra search word" />
            </details>
          </div>
        )}
        <div className="tiny">Text clues show on the TV as written, like "The ______ in the Rye". Uploaded pictures are named after their file, so rename them below.{noPic ? ` ${noPic} card${noPic === 1 ? ' has' : 's have'} no picture yet and won't be saved without one.` : ''}</div>
        {waiting > 0 && <div className="ed-warn">{waiting} still waiting for a photo. They fill in by themselves over a few minutes and stay out of the game until then. If one stays empty, use Find photo.</div>}
        {toCheck > 0 && <div className="ed-warn">{toCheck} picked automatically (marked NEW). Tap one to see it big, swap any that are wrong, then Save to clear the marks.</div>}
        <div className="ed-items">
          {items.map((it) => (
            <div key={it.key} className="ed-item">
              <div className="ed-item-pic">
                {it.img || it.e ? (
                  <button className="ed-pic-btn" onClick={() => setViewing(it.key)} title="See it big">
                    <FoPicture fo={it} size={84} round={false} />
                    {it.auto && <span className="ed-icon-tag">NEW</span>}
                  </button>
                ) : it.text != null ? (
                  <textarea className="field ed-clue" rows={3} maxLength={200} value={it.text || ''} onChange={(e) => setItem(it.key, { text: e.target.value })} placeholder="The ______ in the Rye" />
                ) : (
                  <div className="ed-nopic">{it.find ? 'Waiting for a photo' : 'No picture yet'}</div>
                )}
                <button className="ed-replace as-btn" onClick={() => setPicking(it.key)}>Find photo</button>
                <label className="ed-replace">
                  Upload
                  <input type="file" accept="image/*" hidden onChange={(e) => { replacePicture(it.key, e.target.files[0]); e.target.value = ''; }} />
                </label>
              </div>
              <div className="ed-item-fields">
                <input className="field" maxLength={80} value={it.n} onChange={(e) => setItem(it.key, it.find ? { n: e.target.value, find: e.target.value } : { n: e.target.value })} placeholder="Answer" aria-label="Answer" />
                <input className="field small" maxLength={300} value={it.aliasText} onChange={(e) => setItem(it.key, { aliasText: e.target.value })} placeholder="Also OK (comma-separated)" aria-label="Other accepted answers" />
              </div>
              <button className="btn small ghost ed-item-x" onClick={() => removeItem(it.key)} aria-label={`Remove ${it.n || 'item'}`}>✕</button>
            </div>
          ))}
        </div>
        {error && <div className="ed-error" role="alert">{error}</div>}
        <FormButtons isNew={isNew} saving={saving || !!uploading} onSave={save} onDelete={remove} onClose={onClose} what="deck" />
      </div>
      {viewing != null && (() => {
        const pics = items.filter((x) => x.img);
        const i = pics.findIndex((x) => x.key === viewing);
        const it = pics[i];
        if (!it) return null;
        return (
          <BigPicture
            src={it.img} title={it.n || 'Untitled card'}
            info={`${i + 1} of ${pics.length}${it.credit ? ` · ${it.credit}` : ''}`}
            onPrev={i > 0 ? () => setViewing(pics[i - 1].key) : null}
            onNext={i < pics.length - 1 ? () => setViewing(pics[i + 1].key) : null}
            onBack={() => setViewing(null)}
            actions={[
              { label: 'Find another photo', onClick: () => { setViewing(null); setPicking(it.key); } },
              { label: 'Close', kind: 'primary', onClick: () => setViewing(null) },
            ]}
          />
        );
      })()}
      {picking != null && (
        <PhotoPicker
          initial={(items.find((x) => x.key === picking) || {}).n || ''}
          hint={hint}
          stock={data.stock}
          onClose={() => setPicking(null)}
          onPick={(url, credit) => { setItem(picking, { img: url, credit, e: null, text: null, auto: false }); setPicking(null); }}
        />
      )}
    </Sheet>
  );
}

function PhotoPicker({ initial, hint, stock = [], onPick, onClose }) {
  const [q, setQ] = useState(initial);
  const [results, setResults] = useState(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null); // index of the photo shown big
  const search = async (text = q) => {
    if (!text.trim()) return;
    setBusy('Searching…');
    setError('');
    // once you type your own words, search exactly those
    const res = await emitAck('editor:photoSearch', { q: text, hint: text.trim() === initial.trim() ? hint : '' });
    setBusy('');
    setPreview(null);
    if (res.ok) setResults(res.results); else { setError(res.error); setResults([]); }
  };
  useEffect(() => { search(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !document.querySelector('.ed-preview') && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  // a picture copied from anywhere (like Google Images) can be pasted straight in
  useEffect(() => {
    const onPaste = async (e) => {
      const file = [...(e.clipboardData?.files || [])].find((f) => f.type.startsWith('image/'));
      if (!file) return;
      e.preventDefault();
      setBusy('Saving the pasted picture…');
      setError('');
      try {
        const res = await emitAck('editor:uploadImage', await shrinkPicture(file));
        if (!res.ok) throw new Error(res.error);
        onPick(res.url, null);
      } catch (err) {
        setError(err.message);
        setBusy('');
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [onPick]);
  const pick = async (r) => {
    setBusy('Saving that photo…');
    setError('');
    const res = await emitAck('editor:photoImport', { id: r.id, thumb: r.thumb });
    setBusy('');
    if (res.ok) onPick(res.url, r.credit); else setError(res.error);
  };
  return (
    <div className="ed-sheet-wrap top" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ed-sheet wide" role="dialog" aria-modal="true" aria-label="Find a photo">
        <div className="ed-sheet-head"><strong className="pc">Find a photo</strong><button className="btn small ghost" onClick={onClose} aria-label="Close">✕</button></div>
        <form className="ed-filters" onSubmit={(e) => { e.preventDefault(); search(); }}>
          <input className="field ed-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="What should it show?" autoFocus />
          <button className="btn primary" type="submit" disabled={!!busy}>Search</button>
          <a className="btn" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }} target="_blank" rel="noreferrer"
            href={`https://www.google.com/search?tbm=isch&tbs=il:cl&q=${encodeURIComponent(q)}`}>Google Images ↗</a>
        </form>
        <div className="tiny" style={{ marginTop: 6 }}>From Google (opens showing reusable pictures): copy the picture, come back here and paste it. Or save it and use Upload on the card.</div>
        <div className="tiny" style={{ margin: '8px 0' }}>{busy || `Free-to-reuse photos${hint && q.trim() === initial.trim() ? `, searching with "${hint}" too` : ''}. Tap a photo to see it big. Not right? Try other words.`}</div>
        {error && <div className="ed-error" role="alert">{error}</div>}
        <div className="ed-photos">
          {(results || []).map((r) => (
            <button key={r.thumb} className="ed-photo" onClick={() => !busy && setPreview(results.indexOf(r))} title={r.title}>
              <img src={r.thumb} alt={r.title} loading="lazy" />
              <span>{r.source}</span>
            </button>
          ))}
          {results && !results.length && !error && <div className="muted">No photos found. Try different words.</div>}
        </div>
        <div className="tiny" style={{ marginTop: 10 }}>
          {stock.length ? <>Photos from {stock.map((n) => <a key={n} href={n === 'Pexels' ? 'https://www.pexels.com' : 'https://pixabay.com'} target="_blank" rel="noreferrer" style={{ color: 'var(--cyan)' }}>{n}</a>).reduce((x, y) => [x, ' and ', y])}, plus Wikipedia, Wikimedia Commons and Flickr.</>
            : 'Stock photos are off. Add a free Pexels or Pixabay key to get plainer photos (see the README).'}
        </div>
      </div>
      {preview != null && results?.[preview] && (
        <PhotoPreview
          r={results[preview]}
          pos={`${preview + 1} of ${results.length}`}
          busy={busy}
          error={error}
          onPrev={preview > 0 ? () => setPreview(preview - 1) : null}
          onNext={preview < results.length - 1 ? () => setPreview(preview + 1) : null}
          onBack={() => setPreview(null)}
          onUse={() => pick(results[preview])}
        />
      )}
    </div>
  );
}

// A picture shown big, with arrows to flip and buttons along the bottom.
function BigPicture({ src, fallback, title, info, error, onPrev, onNext, onBack, actions, onEnter }) {
  const [shown, setShown] = useState(src);
  useEffect(() => setShown(src), [src]);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowLeft' && onPrev) onPrev();
      else if (e.key === 'ArrowRight' && onNext) onNext();
      else if (e.key === 'Escape') { e.stopPropagation(); onBack(); }
      else if (e.key === 'Enter' && onEnter) onEnter();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onPrev, onNext, onBack, onEnter]);
  return (
    <div className="ed-preview" role="dialog" aria-modal="true" aria-label={title || 'Picture'} onMouseDown={(e) => e.target === e.currentTarget && onBack()}>
      <div className="ed-preview-img" onMouseDown={(e) => e.target === e.currentTarget && onBack()}>
        {onPrev && <button className="ed-preview-arrow left" onClick={onPrev} aria-label="Previous">‹</button>}
        {shown ? <img src={shown} alt={title || ''} onError={() => fallback && shown !== fallback && setShown(fallback)} /> : null}
        {onNext && <button className="ed-preview-arrow right" onClick={onNext} aria-label="Next">›</button>}
      </div>
      <div className="ed-preview-bar">
        <div className="ed-preview-info">
          <div className="ed-preview-title">{title}</div>
          {info && <div className="tiny">{info}</div>}
          {error && <div className="ed-error" role="alert" style={{ marginTop: 6 }}>{error}</div>}
        </div>
        <div className="ed-preview-buttons">
          {actions.map((a) => <button key={a.label} className={`btn ${a.kind || 'ghost'}`} disabled={a.disabled} onClick={a.onClick}>{a.label}</button>)}
        </div>
      </div>
    </div>
  );
}

// A search result, big, so it can be checked before it goes in the deck.
function PhotoPreview({ r, pos, busy, error, onPrev, onNext, onBack, onUse }) {
  return (
    <BigPicture
      src={r.large || r.thumb} fallback={r.thumb} title={r.title} error={error}
      info={<>{pos} · {r.source}{r.credit ? ` · ${r.credit}` : ''}{r.page && <> · <a href={r.page} target="_blank" rel="noreferrer">source</a></>}</>}
      onPrev={onPrev} onNext={onNext} onBack={onBack} onEnter={busy ? null : onUse}
      actions={[{ label: 'Back', onClick: onBack }, { label: busy || 'Use this photo', kind: 'primary', disabled: !!busy, onClick: onUse }]}
    />
  );
}

