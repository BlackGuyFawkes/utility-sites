import { Routes, Route, Navigate } from 'react-router';
import Layout from './components/Layout';
import Home from './pages/Home';
import DrugPage from './pages/DrugPage';
import SymptomPage from './pages/SymptomPage';
import RecallPage from './pages/RecallPage';
import SearchPage from './pages/SearchPage';
import SymptomsPage from './pages/SymptomsPage';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/drug/:slug" element={<DrugPage />} />
        <Route path="/side-effect/:slug" element={<SymptomPage />} />
        <Route path="/symptoms" element={<SymptomsPage />} />
        <Route path="/recalls" element={<RecallPage />} />
        <Route path="/search/:term" element={<SearchPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
