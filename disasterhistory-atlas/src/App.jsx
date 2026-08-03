import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import DisastersPage from './pages/DisastersPage';
import DisasterPage from './pages/DisasterPage';
import StatesPage from './pages/StatesPage';
import StatePage from './pages/StatePage';
import CountiesPage from './pages/CountiesPage';
import CountyPage from './pages/CountyPage';
import HazardsPage from './pages/HazardsPage';
import HazardPage from './pages/HazardPage';
import YearsPage from './pages/YearsPage';
import YearPage from './pages/YearPage';
import {
  AboutPage, MethodologyPage, DataSourcesPage, EditorialPolicyPage,
  ContactPage, PrivacyPage, TermsPage, CookiePolicyPage, DisclaimerPage
} from './pages/StaticPages';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return <Routes><Route element={<Layout />}>
    <Route index element={<HomePage />} />
    <Route path="search" element={<SearchPage />} />
    <Route path="disasters" element={<DisastersPage />} />
    <Route path="disaster/:number/:slug?" element={<DisasterPage />} />
    <Route path="states" element={<StatesPage />} />
    <Route path="state/:slug" element={<StatePage />} />
    <Route path="counties" element={<CountiesPage />} />
    <Route path="county/:state/:slug" element={<CountyPage />} />
    <Route path="hazards" element={<HazardsPage />} />
    <Route path="hazard/:slug" element={<HazardPage />} />
    <Route path="years" element={<YearsPage />} />
    <Route path="year/:year" element={<YearPage />} />
    <Route path="about" element={<AboutPage />} />
    <Route path="methodology" element={<MethodologyPage />} />
    <Route path="data-sources" element={<DataSourcesPage />} />
    <Route path="editorial-policy" element={<EditorialPolicyPage />} />
    <Route path="contact" element={<ContactPage />} />
    <Route path="privacy" element={<PrivacyPage />} />
    <Route path="terms" element={<TermsPage />} />
    <Route path="cookie-policy" element={<CookiePolicyPage />} />
    <Route path="disclaimer" element={<DisclaimerPage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Route></Routes>;
}
