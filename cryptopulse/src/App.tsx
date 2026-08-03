import { Routes, Route, Navigate } from 'react-router';
import Layout from './components/Layout';
import Home from './pages/Home';
import CoinPage from './pages/CoinPage';
import ConvertPage from './pages/ConvertPage';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/coin/:id" element={<CoinPage />} />
        <Route path="/converter" element={<ConvertPage />} />
        <Route path="/convert/:pair" element={<ConvertPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
