import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ClassPage from './pages/ClassPage';
import HomePage from './pages/HomePage';
import ManufacturerPage from './pages/ManufacturerPage';
import ManufacturersPage from './pages/ManufacturersPage';
import NotFoundPage from './pages/NotFoundPage';
import ProductCodePage from './pages/ProductCodePage';
import ProductCodesPage from './pages/ProductCodesPage';
import RecallDetailPage from './pages/RecallDetailPage';
import RecallsPage from './pages/RecallsPage';
import SearchPage from './pages/SearchPage';
import SpecialtiesPage from './pages/SpecialtiesPage';
import SpecialtyPage from './pages/SpecialtyPage';
import StaticPage from './pages/StaticPage';
import YearPage from './pages/YearPage';

const staticRoutes = ['about', 'methodology', 'sources', 'editorial', 'privacy', 'terms', 'cookies', 'disclaimer', 'contact'];

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="recalls" element={<RecallsPage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="recall/:recallNumber/:slug?" element={<RecallDetailPage />} />
        <Route path="manufacturers" element={<ManufacturersPage />} />
        <Route path="manufacturer/:manufacturer/:slug?" element={<ManufacturerPage />} />
        <Route path="product-codes" element={<ProductCodesPage />} />
        <Route path="product-code/:productCode/:slug?" element={<ProductCodePage />} />
        <Route path="specialties" element={<SpecialtiesPage />} />
        <Route path="specialty/:specialtySlug" element={<SpecialtyPage />} />
        <Route path="class/:classSlug" element={<ClassPage />} />
        <Route path="year/:year" element={<YearPage />} />
        {staticRoutes.map((path) => <Route key={path} path={path} element={<StaticPage pageKey={path} />} />)}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
