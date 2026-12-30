import { io } from 'socket.io-client';
import { useEffect, useRef, useState } from 'react';

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ||
  (import.meta.env.PROD ? window.location.origin : `http://${window.location.hostname}:5000`);

export const socket = io(SERVER_URL, {
  transports: ['websocket'],
  upgrade: false,
  reconnection: true,
  reconnectionDelay: 500,
  reconnectionDelayMax: 3000,
});

// A stable id per phone, so a locked or sleeping phone rejoins as the same player.
export function getPid() {
  let pid = null;
  try { pid = localStorage.getItem('hotseat-pid'); } catch { /* private mode */ }
  if (!pid) {
    pid = 'p' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
    try { localStorage.setItem('hotseat-pid', pid); } catch { /* private mode */ }
  }
  return pid;
}

let offset = 0; // server clock minus local clock
export const serverNow = () => Date.now() + offset;

export function useGame(role) {
  const [view, setView] = useState(null);
  const [connected, setConnected] = useState(socket.connected);
  const roleRef = useRef(role);
  roleRef.current = role;

  useEffect(() => {
    const hello = () => socket.emit('hello', { role: roleRef.current, pid: roleRef.current === 'player' ? getPid() : null });
    const onConnect = () => { setConnected(true); hello(); syncClock(); };
    const onDisconnect = () => setConnected(false);
    const onView = (v) => setView(v);
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('view', onView);
    if (socket.connected) { hello(); syncClock(); }
    // phones: when the screen wakes up, make sure we are still connected
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      if (!socket.connected) socket.connect(); else hello();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('view', onView);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  return { view, connected };
}

function syncClock() {
  const samples = [];
  let n = 0;
  const once = () => {
    const t0 = Date.now();
    socket.timeout(2000).emit('time:ping', t0, (err, res) => {
      if (!err && res) {
        const t1 = Date.now();
        samples.push({ rtt: t1 - t0, off: res.server - (t0 + (t1 - t0) / 2) });
        const best = samples.sort((a, b) => a.rtt - b.rtt)[0];
        offset = best.off;
      }
      if (++n < 5) setTimeout(once, 150);
    });
  };
  once();
}

// Re-render on a timer, for countdowns.
export function useTicker(ms = 200) {
  const [, setT] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setT((x) => x + 1), ms);
    return () => clearInterval(id);
  }, [ms]);
  return serverNow();
}

export const send = (event, payload) => socket.emit(event, payload);
