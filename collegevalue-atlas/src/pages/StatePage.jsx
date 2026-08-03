import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import CollegeCard from '../components/CollegeCard';
import StatusBanner from '../components/StatusBanner';
import Faq from '../components/Faq';
import { collegesForState } from '../lib/catalog';
import { searchColleges } from '../lib/api';
import { stateNames } from './StatesPage';
import { SITE } from '../config/site';

export default function StatePage() {
  const { code } = useParams(); const stateCode = code.toUpperCase(); const stateName = stateNames[stateCode];
  const local = useMemo(() => collegesForState(stateCode), [stateCode]);
  const [result,setResult] = useState({colleges:local,source:'mock',loading:true});
  useEffect(() => { const controller=new AbortController(); searchColleges({state:stateCode,perPage:24,signal:controller.signal}).then((data)=>setResult({colleges:data.results||[],source:'live',loading:false})).catch((error)=>{if(error.name!=='AbortError')setResult({colleges:local,source:'mock',loading:false});}); return()=>controller.abort(); },[stateCode,local]);
  if (!stateName) return <main className="container content-section"><Seo title="State not found" description="The requested state directory was not found." path={`/state/${code}`} noindex/><div className="empty-state"><h1>State not found</h1></div></main>;
  const description = `Compare colleges in ${stateName} by average net price, graduation rate, student debt and post-college earnings.`;
  const schema = { '@context':'https://schema.org','@type':'CollectionPage',name:`Colleges in ${stateName}`,description,url:`${SITE.url}/state/${code}` };
  return <main className="container content-section"><Seo title={`Colleges in ${stateName}: Cost and Outcomes`} description={description} path={`/state/${code}`} noindex={!result.loading && !result.colleges.length} schema={schema}/><Breadcrumbs items={[{label:'States',to:'/states'},{label:stateName}]}/><div className="page-heading"><p className="eyebrow">State college guide</p><h1>Colleges in {stateName}</h1><p>{description} Use these profiles as a starting point, then verify current prices and aid directly with each institution.</p></div>{!result.loading && <StatusBanner source={result.source}/>} {result.loading ? <div className="skeleton-grid">{Array.from({length:6}).map((_,i)=><div className="skeleton-card" key={i}/>)}</div> : result.colleges.length ? <div className="card-grid">{result.colleges.map((college)=><CollegeCard key={college.id} college={college}/>)}</div> : <div className="empty-state"><h2>No local records available</h2><p>Configure the College Scorecard API key to load the live {stateName} directory.</p></div>}<section className="content-section editorial-copy"><h2>How to compare {stateName} colleges</h2><p>Start with average net price rather than published tuition alone, then examine completion and debt. Public colleges may charge different rates based on residency. Program availability and outcomes can also differ substantially within the same institution.</p></section><Faq items={[{question:`What does college cost in ${stateName}?`,answer:'Cost differs by institution, residency, housing and financial aid. Each profile separates published tuition from average net price where data is available.'},{question:'Are the schools ranked?',answer:'Profiles can be sorted and compared, but CollegeValue Atlas does not sell placements. The value score is a transparent summary, not an official government ranking.'}]}/></main>;
}
