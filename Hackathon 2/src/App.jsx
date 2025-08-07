import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './components/Home';
import GrammarGalaxy from './components/games/GrammarGalaxy';
import FractionFrenzy from './components/games/FractionFrenzy';
import CodeQuest from './components/games/CodeQuest';
import ScienceLab from './components/games/ScienceLab';
import NotFound from './components/NotFound';
import MathMeteorDefense from './components/games/MathMeteorDefense';
import GeoQuest from './components/games/GeoQuest';
import TimeTravelMath from './components/games/TimeTravelMath';
import MusicMaestro from './components/games/MusicMaestro';

export default function App() {
  return (
    <Router>
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        overflow: 'auto',
        background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
        color: '#fff',
        fontFamily: '"Poppins", sans-serif'
      }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/grammar-galaxy" element={<GrammarGalaxy />} />
          <Route path="/fraction-frenzy" element={<FractionFrenzy />} />
          <Route path="/code-quest" element={<CodeQuest />} />
          <Route path="/science-lab" element={<ScienceLab />} />
          <Route path="/math-meteor" element={<MathMeteorDefense />} />
          <Route path="/geo-quest" element={<GeoQuest />} />
          <Route path="/time-math" element={<TimeTravelMath />} />
          <Route path="/music-maestro" element={<MusicMaestro />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </Router>
  );
}
