import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import BanksPage from './pages/BanksPage';
import BankPage from './pages/BankPage';
import StatesPage from './pages/StatesPage';
import StatePage from './pages/StatePage';
import CitiesPage from './pages/CitiesPage';
import CityPage from './pages/CityPage';
import FailuresPage from './pages/FailuresPage';
import FailureYearPage from './pages/FailureYearPage';
import ComparePage from './pages/ComparePage';
import {
  AboutPage, MethodologyPage, DataSourcesPage, EditorialPolicyPage,
  ContactPage, PrivacyPage, TermsPage, CookiePolicyPage, DisclaimerPage
} from './pages/StaticPages';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return <Routes><Route element={<Layout />}>
    <Route index element={<HomePage />} />
    <Route path="search" element={<SearchPage />} />
    <Route path="banks" element={<BanksPage />} />
    <Route path="bank/:cert/:slug?" element={<BankPage />} />
    <Route path="states" element={<StatesPage />} />
    <Route path="state/:code" element={<StatePage />} />
    <Route path="cities" element={<CitiesPage />} />
    <Route path="city/:state/:slug" element={<CityPage />} />
    <Route path="failures" element={<FailuresPage />} />
    <Route path="failures/:year" element={<FailureYearPage />} />
    <Route path="compare" element={<ComparePage />} />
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
