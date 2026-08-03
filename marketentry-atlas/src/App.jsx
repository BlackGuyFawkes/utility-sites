import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ComparePage from './pages/ComparePage';
import HomePage from './pages/HomePage';
import IndustriesPage from './pages/IndustriesPage';
import IndustryPage from './pages/IndustryPage';
import MarketIndustryPage from './pages/MarketIndustryPage';
import MarketPage from './pages/MarketPage';
import MarketsPage from './pages/MarketsPage';
import NotFoundPage from './pages/NotFoundPage';
import SearchPage from './pages/SearchPage';
import StatePage from './pages/StatePage';
import StaticPage from './pages/StaticPage';

const staticRoutes = ['about', 'methodology', 'sources', 'editorial', 'privacy', 'terms', 'cookies', 'disclaimer', 'contact'];

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="markets" element={<MarketsPage />} />
        <Route path="industries" element={<IndustriesPage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="compare" element={<ComparePage />} />
        <Route path="state/:stateSlug" element={<StatePage />} />
        <Route path="market/:type/:stateFips/:geoCode/:slug" element={<MarketPage />} />
        <Route path="market/:type/:stateFips/:geoCode/:slug/industry/:naics/:industrySlug" element={<MarketIndustryPage />} />
        <Route path="industry/:naics/:industrySlug" element={<IndustryPage />} />
        {staticRoutes.map((path) => <Route key={path} path={path} element={<StaticPage pageKey={path} />} />)}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
