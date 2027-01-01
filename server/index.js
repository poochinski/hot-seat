const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const { Game } = require('./game');
const store = require('./store');
const photos = require('./photos');
const autophotos = require('./autophotos');

const app = express();
const server = http.createServer(app);
// maxHttpBufferSize leaves room for picture uploads from the editor
const io = new Server(server, { cors: { origin: '*' }, pingInterval: 10000, pingTimeout: 8000, maxHttpBufferSize: 5e6 });

// ─── broadcast: every socket gets its own view (no answers leak to phones/TV) ─
let pending = false;
function broadcast() {
  if (pending) return;
  pending = true;
  setImmediate(() => {
    pending = false;
    for (const [, s] of io.of('/').sockets) sendView(s);
  });
}

function sendView(s) {
  if (!s.data.role) return;
  try {
    s.emit('view', game.view(s.data.role, s.data.pid));
  } catch (e) {
    console.error('[view]', e);
  }
}

const game = new Game(broadcast);

// ─── sockets ──────────────────────────────────────────────────────────────────
const ROLES = new Set(['host', 'display', 'player']);

const editorData = () => ({
  ...store.info(),
  stock: [photos.pexelsOn() && 'Pexels', photos.pixabayOn() && 'Pixabay'].filter(Boolean),
  trivia: store.triviaAll(), huddle: store.huddleAll(), decks: store.decksAll(),
});

io.on('connection', (socket) => {
  socket.on('hello', ({ role, pid } = {}) => {
    const prevPid = socket.data.pid;
    socket.data.role = ROLES.has(role) ? role : 'player';
    socket.data.pid = typeof pid === 'string' ? pid.slice(0, 40) : null;
    if (socket.data.role === 'player' && socket.data.pid && socket.data.pid !== prevPid) {
      if (prevPid) game.detach(prevPid);
      game.attach(socket.data.pid);
    }
    sendView(socket);
    broadcast();
  });

  socket.on('time:ping', (t0, ack) => {
    if (typeof ack === 'function') ack({ t0, server: Date.now() });
  });

  const asPlayer = (event, fn) => {
    socket.on(event, (payload = {}) => {
      const pid = socket.data.pid;
      if (socket.data.role !== 'player' || !pid) return;
      game.safe(() => fn(pid, payload || {}));
    });
  };

  const asHost = (event, fn) => {
    socket.on(event, (payload = {}) => {
      if (socket.data.role !== 'host') return;
      game.safe(() => fn(payload || {}));
    });
  };

  // players
  asPlayer('player:join', (pid, { name, birthYear }) => game.join(pid, name, birthYear));
  asPlayer('player:buzz', (pid, { armId, rt }) => game.buzz(pid, armId, rt));
  // phones only answer in a team rescue; buzz-in answers are spoken and the host taps them
  asPlayer('player:answer', (pid, { idx }) => {
    if (game.phase === 'rescue') game.rescueAnswer(pid, idx);
  });
  asPlayer('player:vote', (pid, { alloc }) => game.castVote(pid, alloc));
  asPlayer('player:voteLock', (pid) => game.lockVote(pid));
  asPlayer('player:huddleAdd', (pid, { text }) => game.huddleAdd(pid, text));
  asPlayer('player:huddleToggle', (pid, { id }) => game.huddleToggle(pid, id));

  // host
  asHost('host:settings', (s) => game.updateSettings(s));
  asHost('host:renameTeam', ({ team, name }) => game.renameTeam(team, name));
  asHost('host:moveTeam', ({ pid, team }) => game.moveTeam(pid, team));
  asHost('host:autoBalance', () => game.autoBalance());
  asHost('host:kick', ({ pid }) => game.kick(pid));
  asHost('host:start', () => game.start());
  asHost('host:next', () => game.hostNext());
  asHost('host:answerFor', ({ idx }) => game.hostAnswer(idx));
  asHost('host:timeUp', () => game.hostTimeUp());
  asHost('host:void', () => game.voidQuestion());
  asHost('host:showQuestion', () => game.showQuestion());
  asHost('host:skipTurn', () => game.skipTurn());
  asHost('host:swapChallenger', () => game.swapChallenger());
  asHost('host:testSound', () => io.emit('sound:test'));
  asHost('host:spin', () => game.hostSpin());
  asHost('host:respinDeck', () => game.respinDeck());
  asHost('host:foCorrect', () => game.foCorrect());
  asHost('host:foPass', () => game.foPass());
  asHost('host:huddleAccept', ({ team, id }) => game.hostHuddleAccept(team, id));
  asHost('host:adjust', ({ team, delta }) => game.adjust(team, delta));
  asHost('host:practice', ({ game: g } = {}) => game.startPractice(g));
  asHost('host:endRound', () => game.endRoundSoon());
  asHost('host:endRoundNow', () => game.endRoundNow());
  asHost('host:oneMore', () => game.oneMore());
  asHost('host:endGame', () => game.finale());
  asHost('host:lobby', () => game.backToLobby());

  // ─── question editor (/editor) ──────────────────────────────────────────────
  // Edits go straight to the database; the next question the game picks uses them.
  const editorAction = (event, fn) => socket.on(event, async (payload, ack) => {
    const reply = typeof ack === 'function' ? ack : () => {};
    try {
      reply({ ok: true, ...(await fn(payload || {})) });
    } catch (e) {
      const userFacing = e instanceof store.InputError || e instanceof photos.PhotoError;
      if (!userFacing) console.error(`[editor] ${event}:`, e.message);
      reply({ ok: false, error: userFacing ? e.message : 'Something went wrong. Try again.' });
    }
  });
  socket.on('editor:get', () => {
    socket.join('editors');
    socket.emit('editor:data', editorData());
  });
  editorAction('editor:saveTrivia', async (q) => {
    const item = await store.saveTrivia(q);
    io.to('editors').emit('editor:trivia', { item });
    return { item };
  });
  editorAction('editor:deleteTrivia', async ({ id }) => {
    if (await store.removeTrivia(id)) io.to('editors').emit('editor:trivia', { removed: id });
    return {};
  });
  editorAction('editor:saveHuddle', async (h) => {
    const item = await store.saveHuddle(h);
    io.to('editors').emit('editor:huddle', { item });
    return { item };
  });
  editorAction('editor:deleteHuddle', async ({ id }) => {
    if (await store.removeHuddle(id)) io.to('editors').emit('editor:huddle', { removed: id });
    return {};
  });

  editorAction('editor:saveDeck', async (d) => {
    const item = await store.saveDeck(d);
    io.to('editors').emit('editor:deck', { item });
    return { item };
  });
  editorAction('editor:deleteDeck', async ({ id }) => {
    if (await store.removeDeck(id)) io.to('editors').emit('editor:deck', { removed: id });
    return {};
  });
  editorAction('editor:uploadImage', async ({ mime, data }) => ({ url: await store.saveImage(mime, data) }));
  // photo search (runs from this server, one Wikimedia request a second)
  editorAction('editor:photoSearch', async ({ q, hint }) => (autophotos.editorIsSearching(), { results: await photos.searchPhotos(q, hint) }));
  editorAction('editor:photoImport', async ({ id, thumb }) => {
    autophotos.editorIsSearching();
    const pic = await photos.fetchPhoto(id || thumb);
    return { url: await store.saveImage(pic.mime, pic.data) };
  });
  // "find photos for all": best match for one answer, saved in one step
  editorAction('editor:photoBest', async ({ q, hint }) => {
    autophotos.editorIsSearching();
    const [best] = await photos.searchPhotos(q, hint, { quick: true });
    if (!best) throw new photos.PhotoError(`No photo found for "${q}".`);
    const pic = await photos.fetchPhoto(best.id);
    return { url: await store.saveImage(pic.mime, pic.data), credit: best.credit };
  });

  socket.on('disconnect', () => {
    if (socket.data.role === 'player' && socket.data.pid) {
      game.detach(socket.data.pid);
      broadcast();
    }
  });
});

// ─── http ─────────────────────────────────────────────────────────────────────
// pictures uploaded in the editor
app.get('/img/:ref', async (req, res) => {
  try {
    const img = await store.getImage(req.params.ref);
    if (!img) return res.status(404).set('Cache-Control', 'no-store').end();
    res.set('Content-Type', img.mime);
    // fingerprinted addresses never change, so they can be kept forever; bare numbers can't
    res.set('Cache-Control', img.exact ? 'public, max-age=31536000, immutable' : 'no-cache');
    res.send(img.data);
  } catch (e) {
    console.error('[img]', e.message);
    res.status(500).end();
  }
});

app.get('/health', (req, res) => res.json({ ok: true, phase: game.phase, players: game.players.size }));

const clientBuild = path.join(__dirname, '../client/dist');
app.use(express.static(clientBuild));
app.get('/{*path}', (req, res) => res.sendFile(path.join(clientBuild, 'index.html')));

const PORT = process.env.PORT || 5000;
const startAutophotos = () => autophotos.run((item) => io.to('editors').emit('editor:deck', { item })).catch((e) => console.error('[autophotos]', e.message));
// the database can turn up after the game has started: refresh open editors then
const onLateDatabase = () => { io.to('editors').emit('editor:data', editorData()); startAutophotos(); };
store.init(onLateDatabase).finally(() => {
  server.listen(PORT, () => {
    console.log(`Hot Seat server running on http://localhost:${PORT}`);
    if (!store.info().problem) startAutophotos();
  });
});
