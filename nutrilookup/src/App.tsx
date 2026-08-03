import { Routes, Route, Navigate } from 'react-router';
import Layout from './components/Layout';
import Home from './pages/Home';
import ProductPage from './pages/ProductPage';
import ListPage from './pages/ListPage';
import ComparePage from './pages/ComparePage';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/product/:barcode" element={<ProductPage />} />
        <Route path="/search/:term" element={<ListPage mode="search" />} />
        <Route path="/brand/:slug" element={<ListPage mode="brand" />} />
        <Route path="/category/:slug" element={<ListPage mode="category" />} />
        <Route path="/diet/:slug" element={<ListPage mode="diet" />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
