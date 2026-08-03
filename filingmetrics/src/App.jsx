import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ComparePage from './pages/ComparePage';
import CompanyPage from './pages/CompanyPage';
import DirectoryPage from './pages/DirectoryPage';
import FilingsPage from './pages/FilingsPage';
import HomePage from './pages/HomePage';
import MetricDirectoryPage from './pages/MetricDirectoryPage';
import MetricPage from './pages/MetricPage';
import NotFoundPage from './pages/NotFoundPage';
import SearchPage from './pages/SearchPage';
import StaticPage from './pages/StaticPage';

const staticRoutes = ['about', 'methodology', 'sources', 'editorial', 'privacy', 'terms', 'cookies', 'disclaimer', 'contact'];

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="companies" element={<DirectoryPage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="compare" element={<ComparePage />} />
        <Route path="metrics/:metricKey" element={<MetricDirectoryPage />} />
        <Route path="company/:cik/:slug" element={<CompanyPage />} />
        <Route path="company/:cik/:slug/filings" element={<FilingsPage />} />
        <Route path="company/:cik/:slug/metric/:metricKey" element={<MetricPage />} />
        {staticRoutes.map((path) => <Route key={path} path={path} element={<StaticPage pageKey={path} />} />)}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
