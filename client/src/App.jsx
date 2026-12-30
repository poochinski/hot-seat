import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Landing from './screens/Landing';
import Display from './screens/Display';
import Host from './screens/Host';
import Player from './screens/Player';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/player" element={<Player />} />
        <Route path="/play" element={<Player />} />
        <Route path="/display" element={<Display />} />
        <Route path="/tv" element={<Display />} />
        <Route path="/host" element={<Host />} />
        <Route path="*" element={<Landing />} />
      </Routes>
    </BrowserRouter>
  );
}
