import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import FacilitiesPage from './pages/FacilitiesPage';
import FacilityPage from './pages/FacilityPage';
import StatesPage from './pages/StatesPage';
import StatePage from './pages/StatePage';
import CityPage from './pages/CityPage';
import IndustriesPage from './pages/IndustriesPage';
import IndustryPage from './pages/IndustryPage';
import ProgramPage from './pages/ProgramPage';
import CompanyPage from './pages/CompanyPage';
import EnforcementPage from './pages/EnforcementPage';
import SearchPage from './pages/SearchPage';
import StaticPage from './pages/StaticPage';
import NotFoundPage from './pages/NotFoundPage';
const staticRoutes=['about','methodology','sources','editorial','privacy','terms','cookies','disclaimer','contact'];
export default function App(){return <Routes><Route element={<Layout/>}><Route index element={<HomePage/>}/><Route path="facilities" element={<FacilitiesPage/>}/><Route path="facility/:registryId/:slug?" element={<FacilityPage/>}/><Route path="states" element={<StatesPage/>}/><Route path="state/:stateCode" element={<StatePage/>}/><Route path="state/:stateCode/city/:citySlug" element={<CityPage/>}/><Route path="industries" element={<IndustriesPage/>}/><Route path="industry/:naics" element={<IndustryPage/>}/><Route path="program/:programSlug" element={<ProgramPage/>}/><Route path="company/:companyName/:slug?" element={<CompanyPage/>}/><Route path="enforcement" element={<EnforcementPage/>}/><Route path="search" element={<SearchPage/>}/>{staticRoutes.map(path=><Route key={path} path={path} element={<StaticPage pageKey={path}/>}/>)}<Route path="*" element={<NotFoundPage/>}/></Route></Routes>}
