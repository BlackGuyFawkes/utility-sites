import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import CollegePage from './pages/CollegePage';
import StatesPage from './pages/StatesPage';
import StatePage from './pages/StatePage';
import MajorsPage from './pages/MajorsPage';
import MajorPage from './pages/MajorPage';
import ComparePage from './pages/ComparePage';
import { AboutPage, MethodologyPage, DataSourcesPage, ContactPage, PrivacyPage, TermsPage, CookiePolicyPage, DisclaimerPage } from './pages/StaticPages';
import NotFoundPage from './pages/NotFoundPage';

export default function App(){return <Routes><Route element={<Layout/>}><Route index element={<HomePage/>}/><Route path="search" element={<SearchPage/>}/><Route path="college/:slug" element={<CollegePage/>}/><Route path="states" element={<StatesPage/>}/><Route path="state/:code" element={<StatePage/>}/><Route path="majors" element={<MajorsPage/>}/><Route path="major/:slug" element={<MajorPage/>}/><Route path="compare" element={<ComparePage/>}/><Route path="about" element={<AboutPage/>}/><Route path="methodology" element={<MethodologyPage/>}/><Route path="data-sources" element={<DataSourcesPage/>}/><Route path="contact" element={<ContactPage/>}/><Route path="privacy" element={<PrivacyPage/>}/><Route path="terms" element={<TermsPage/>}/><Route path="cookie-policy" element={<CookiePolicyPage/>}/><Route path="disclaimer" element={<DisclaimerPage/>}/><Route path="*" element={<NotFoundPage/>}/></Route></Routes>}
