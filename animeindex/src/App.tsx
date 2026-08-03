import { Routes, Route, Navigate } from 'react-router';
import Layout from './components/Layout';
import Home from './pages/Home';
import BrowsePage from './pages/BrowsePage';
import AnimePage from './pages/AnimePage';
import MangaPage from './pages/MangaPage';
import CharacterPage from './pages/CharacterPage';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/top" element={<BrowsePage mode="top" />} />
        <Route path="/seasonal" element={<BrowsePage mode="seasonal" />} />
        <Route path="/manga" element={<BrowsePage mode="manga" />} />
        <Route path="/characters" element={<BrowsePage mode="characters" />} />
        <Route path="/genre/:id/:slug" element={<BrowsePage mode="genre" />} />
        <Route path="/search/:term" element={<BrowsePage mode="search-anime" />} />
        <Route path="/search-manga/:term" element={<BrowsePage mode="search-manga" />} />
        <Route path="/anime/:id/:slug?" element={<AnimePage />} />
        <Route path="/manga/:id/:slug?" element={<MangaPage />} />
        <Route path="/character/:id/:slug?" element={<CharacterPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
