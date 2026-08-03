import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import CompaniesPage from './pages/CompaniesPage';
import CompanyPage from './pages/CompanyPage';
import ProductsPage from './pages/ProductsPage';
import ProductPage from './pages/ProductPage';
import IssuesPage from './pages/IssuesPage';
import IssuePage from './pages/IssuePage';
import StatesPage from './pages/StatesPage';
import StatePage from './pages/StatePage';
import ComparePage from './pages/ComparePage';
import { AboutPage, MethodologyPage, DataSourcesPage, EditorialPolicyPage, ContactPage, PrivacyPage, TermsPage, CookiePolicyPage, DisclaimerPage } from './pages/StaticPages';
import NotFoundPage from './pages/NotFoundPage';
export default function App(){return <Routes><Route element={<Layout/>}><Route index element={<HomePage/>}/><Route path="search" element={<SearchPage/>}/><Route path="companies" element={<CompaniesPage/>}/><Route path="company/:slug" element={<CompanyPage/>}/><Route path="products" element={<ProductsPage/>}/><Route path="product/:slug" element={<ProductPage/>}/><Route path="issues" element={<IssuesPage/>}/><Route path="issue/:slug" element={<IssuePage/>}/><Route path="states" element={<StatesPage/>}/><Route path="state/:code" element={<StatePage/>}/><Route path="compare" element={<ComparePage/>}/><Route path="about" element={<AboutPage/>}/><Route path="methodology" element={<MethodologyPage/>}/><Route path="data-sources" element={<DataSourcesPage/>}/><Route path="editorial-policy" element={<EditorialPolicyPage/>}/><Route path="contact" element={<ContactPage/>}/><Route path="privacy" element={<PrivacyPage/>}/><Route path="terms" element={<TermsPage/>}/><Route path="cookie-policy" element={<CookiePolicyPage/>}/><Route path="disclaimer" element={<DisclaimerPage/>}/><Route path="*" element={<NotFoundPage/>}/></Route></Routes>}
