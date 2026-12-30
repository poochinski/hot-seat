import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Display from './screens/Display';
import Host from './screens/Host';
import Player from './screens/Player';

function Landing() {
  const roles = [
    { to: '/play', label: 'Play', desc: 'Join on your phone' },
    { to: '/tv', label: 'TV', desc: 'Show the game on the big screen' },
    { to: '/host', label: 'Host', desc: 'Run the game from an iPad' },
  ];
  return (
    <div className="phone pt-bg" style={{ alignItems: 'center', justifyContent: 'center', gap: 24 }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <div className="pc" style={{ fontSize: 72, lineHeight: 1 }}>HOT SEAT</div>
        <div className="bar-underline" style={{ width: 260 }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, width: '100%', maxWidth: 640 }}>
        {roles.map((r) => (
          <Link key={r.to} to={r.to} className="btn" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, textDecoration: 'none', padding: '20px 14px' }}>
            <span className="pc" style={{ fontSize: 34 }}>{r.label.toUpperCase()}</span>
            <span className="tiny">{r.desc}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/play" element={<Player />} />
        <Route path="/player" element={<Player />} />
        <Route path="/tv" element={<Display />} />
        <Route path="/display" element={<Display />} />
        <Route path="/host" element={<Host />} />
        <Route path="*" element={<Landing />} />
      </Routes>
    </BrowserRouter>
  );
}
