import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { socket } from '../socket';
import Reels from '../components/Reels';
import { Crown } from '../components/ui';

const GAMES = ['trivia', 'faceoff', 'huddle'];
const DECADES = ["'50s", "'60s", "'70s", "'80s", "'90s", '2000s', '2010s', '2020s'];
const TOPICS = ['Music', 'Movies', 'TV', 'Sports', 'News', 'Pop Culture'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const newSpin = () => ({ id: Math.random().toString(36).slice(2), game: pick(GAMES), decade: pick(DECADES), topic: pick(TOPICS) });

function PhoneIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <rect x="6" y="2" width="12" height="20" rx="2.5" /><path d="M10.5 18.5h3" />
    </svg>
  );
}

function TvIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <rect x="2" y="4" width="20" height="13" rx="2" /><path d="M8 21h8M12 17v4" />
    </svg>
  );
}

const ROLES = [
  { to: '/player', label: 'Player', desc: 'Join the game and buzz in', color: '#FF3EC8', icon: <PhoneIcon /> },
  { to: '/host', label: 'Host', desc: 'Run the game', color: '#FFC94A', icon: <Crown size={40} /> },
  { to: '/display', label: 'Display', desc: 'Show on the TV', color: '#3DE1FF', icon: <TvIcon /> },
];

// The front door: a game-show splash with the three ways in, like Jaypardy's.
export default function Landing() {
  const navigate = useNavigate();
  const [connected, setConnected] = useState(socket.connected);
  const [vw, setVw] = useState(window.innerWidth);
  const [spin, setSpin] = useState(newSpin);

  useEffect(() => {
    const on = () => setConnected(true);
    const off = () => setConnected(false);
    const resize = () => setVw(window.innerWidth);
    socket.on('connect', on);
    socket.on('disconnect', off);
    window.addEventListener('resize', resize);
    // attract mode: the reels spin again every few seconds
    const id = setInterval(() => setSpin(newSpin()), 6500);
    return () => {
      socket.off('connect', on);
      socket.off('disconnect', off);
      window.removeEventListener('resize', resize);
      clearInterval(id);
    };
  }, []);

  const reelW = Math.max(90, Math.min(170, Math.floor((Math.min(vw, 760) - 80) / 3)));
  const reelH = Math.round(reelW * 0.5);

  return (
    <div className="pt-bg" style={{ minHeight: '100dvh', position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div className="beam l" />
      <div className="beam r" />

      <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 'clamp(18px, 4vh, 36px)', padding: 'max(36px, env(safe-area-inset-top)) 16px 8px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <h1 className="pc" style={{ margin: 0, fontSize: 'clamp(68px, 15vw, 150px)', lineHeight: 0.9, textShadow: '0 0 40px rgba(122,77,255,.55), 0 0 90px rgba(47,107,255,.35)' }}>HOT SEAT</h1>
          <div className="bar-underline" style={{ width: 'clamp(220px, 52vw, 560px)', height: 6 }} />
          <div style={{ fontSize: 'clamp(13px, 2.6vw, 20px)', fontWeight: 600, letterSpacing: '.24em', color: 'var(--ink-2)', textAlign: 'center' }}>TWO TEAMS · ONE HOT SEAT</div>
        </div>
        <div style={{ position: 'relative' }}>
          <div aria-hidden="true" style={{ position: 'absolute', left: -20, right: -20, top: reelH * 1.2, height: reelH * 0.7, borderRadius: 14, background: 'linear-gradient(90deg,rgba(61,225,255,0),rgba(61,225,255,.35) 18%,rgba(47,107,255,.4) 50%,rgba(255,62,200,.35) 82%,rgba(255,62,200,0))', filter: 'blur(10px)' }} />
          <Reels spin={spin} w={reelW} h={reelH} />
        </div>
      </div>

      <div style={{ position: 'relative', background: 'linear-gradient(to top, rgba(5,8,32,.97) 55%, rgba(5,8,32,0))', padding: 'clamp(28px, 6vh, 56px) clamp(14px, 5vw, 40px) max(20px, env(safe-area-inset-bottom))', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 'clamp(8px, 2vw, 16px)', width: '100%', maxWidth: 760 }}>
          {ROLES.map((r) => (
            <button key={r.to} onClick={() => navigate(r.to)} style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'clamp(4px, 1.4vw, 8px)', minWidth: 0,
              padding: 'clamp(14px, 3vw, 22px) clamp(6px, 2vw, 16px)', borderRadius: 'clamp(12px, 3vw, 18px)',
              border: `2px solid ${r.color}88`, background: `${r.color}14`, color: r.color, cursor: 'pointer',
              boxShadow: `0 0 24px ${r.color}22`, touchAction: 'manipulation',
            }}>
              <span style={{ height: 40, display: 'flex', alignItems: 'center' }}>{r.icon}</span>
              <span className="pc" style={{ fontSize: 'clamp(22px, 5vw, 34px)', color: '#fff', lineHeight: 1 }}>{r.label.toUpperCase()}</span>
              <span style={{ fontSize: 'clamp(11px, 2.4vw, 14px)', color: 'var(--ink-2)', textAlign: 'center', lineHeight: 1.3 }}>{r.desc}</span>
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <button onClick={() => navigate('/editor')} style={{ background: 'none', border: '1.5px solid rgba(140,170,255,.4)', borderRadius: 999, color: 'var(--ink-2)', fontSize: 14, fontWeight: 600, padding: '8px 16px', cursor: 'pointer' }}>
            ✎ Question editor
          </button>
          <span style={{ fontSize: 12, color: connected ? 'var(--green)' : 'var(--ink-3)' }}>{connected ? 'Connected' : 'Connecting…'}</span>
        </div>
      </div>
    </div>
  );
}
