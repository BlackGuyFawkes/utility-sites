import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import RecallsPage from './pages/RecallsPage';
import RecallDetailPage from './pages/RecallDetailPage';
import SearchPage from './pages/SearchPage';
import BrandsPage from './pages/BrandsPage';
import BrandPage from './pages/BrandPage';
import CategoriesPage from './pages/CategoriesPage';
import CategoryPage from './pages/CategoryPage';
import HazardsPage from './pages/HazardsPage';
import HazardPage from './pages/HazardPage';
import RemediesPage from './pages/RemediesPage';
import RemedyPage from './pages/RemedyPage';
import YearPage from './pages/YearPage';
import StaticPage from './pages/StaticPage';
import NotFoundPage from './pages/NotFoundPage';

const staticRoutes = ['about','methodology','sources','editorial','privacy','terms','cookies','disclaimer','contact'];

export default function App() {
  return <Routes><Route element={<Layout />}>
    <Route index element={<HomePage />} />
    <Route path="recalls" element={<RecallsPage />} />
    <Route path="search" element={<SearchPage />} />
    <Route path="recall/:recallId/:slug?" element={<RecallDetailPage />} />
    <Route path="brands" element={<BrandsPage />} />
    <Route path="brand/:brandSlug" element={<BrandPage />} />
    <Route path="categories" element={<CategoriesPage />} />
    <Route path="category/:categorySlug" element={<CategoryPage />} />
    <Route path="hazards" element={<HazardsPage />} />
    <Route path="hazard/:hazardSlug" element={<HazardPage />} />
    <Route path="remedies" element={<RemediesPage />} />
    <Route path="remedy/:remedySlug" element={<RemedyPage />} />
    <Route path="year/:year" element={<YearPage />} />
    {staticRoutes.map((path) => <Route key={path} path={path} element={<StaticPage pageKey={path} />} />)}
    <Route path="*" element={<NotFoundPage />} />
  </Route></Routes>;
}
