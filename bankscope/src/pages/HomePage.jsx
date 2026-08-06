import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import SearchBox from '../components/SearchBox';
import BankCard from '../components/BankCard';
import StatusBanner from '../components/StatusBanner';
import Faq from '../components/Faq';
import AdSlot from '../components/AdSlot';
import { BuildingIcon, ChartIcon, MapPinIcon, ShieldIcon } from '../components/Icons';
import { api } from '../lib/api';
import { cities, cityPath, states, statePath } from '../lib/catalog';
import { SITE } from '../config/site';
import LatestUpdates from '../components/LatestUpdates';

const faq = [
  { q: 'Does BankScope rate the safety of banks?', a: 'No. BankScope displays reported public data and explains common metrics. It does not publish an official safety grade, supervisory rating or recommendation.' },
  { q: 'Are all banks shown FDIC-insured?', a: 'The live institution directory is drawn from the FDIC BankFind Suite. Always confirm the institution name, certificate number and current insurance status in the official FDIC record before opening or moving an account.' },
  { q: 'How often is the information updated?', a: 'Institution records can change as the FDIC updates BankFind. Financial statement data is generally reported quarterly, while branch-deposit information follows its own reporting schedule. Each profile shows the available report date.' },
  { q: 'Why can assets and deposits differ from a bank website?', a: 'The FDIC data uses regulatory reporting definitions and reporting dates. A bank website may use a newer date, a holding-company total or a differently defined figure.' }
];

export default function HomePage() {
  const [banks, setBanks] = useState([]); const [error, setError] = useState('');
  useEffect(() => { api.searchBanks({ limit: 6, sort: 'ASSET' }).then((data) => setBanks(data.banks || [])).catch((e) => setError(e.message)); }, []);
  const schema = [{ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.url, potentialAction: { '@type': 'SearchAction', target: `${SITE.url}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' } }, { '@context': 'https://schema.org', '@type': 'Organization', name: SITE.name, url: SITE.url }];
  return <><LatestUpdates />
    <Seo title="FDIC Bank Profiles, Financial Trends and Branch Data" description="Search FDIC-insured U.S. institutions and explore reported assets, deposits, profitability, branch locations and failure history with clear context." path="/" schema={schema}/>
    <section className="hero"><div className="container hero-grid"><div><p className="eyebrow">Public U.S. banking data, explained</p><h1>Understand a bank beyond its <span>brand name.</span></h1><p className="hero-copy">Search FDIC-insured institutions, review quarterly financial trends, see branch footprints and verify the official certificate number behind a bank.</p><SearchBox/><p className="search-hint">Try a bank name or an FDIC certificate number.</p></div><div className="hero-panel"><p className="eyebrow">One profile brings together</p><div className="signal-grid"><div><BuildingIcon/><span>Institution status and charter</span></div><div><ChartIcon/><span>Assets, deposits and earnings trends</span></div><div><MapPinIcon/><span>Reported branch locations</span></div><div><ShieldIcon/><span>FDIC source links and context</span></div></div><div className="trust-strip"><strong>No proprietary “safety score”</strong><span>We show source data and define what it can—and cannot—tell you.</span></div></div></div></section>

    <section className="section container"><div className="section-heading split"><div><p className="eyebrow">Largest reported institutions</p><h2>Start with active bank profiles</h2><p>Live results are sorted by the latest asset value available through the FDIC institution endpoint.</p></div><Link className="button secondary" to="/banks">Browse all banks</Link></div>{error && <StatusBanner mode="info" message="The live preview is unavailable in this environment. State and city directories still work, and live records will load when deployed with Cloudflare Pages Functions."/>}<div className="card-grid three">{banks.map((bank) => <BankCard key={bank.cert} bank={bank}/>)}</div>{!banks.length && !error && <div className="loading-grid" aria-label="Loading bank profiles"><span/><span/><span/></div>}</section>

    <AdSlot/>
    <section className="section section-tint"><div className="container"><div className="section-heading"><p className="eyebrow">Geographic directories</p><h2>Explore institutions by state</h2><p>State pages create clear, useful landing pages for people researching local and regional banks.</p></div><div className="directory-grid states-preview">{states.slice(0, 18).map((state) => <Link className="directory-card" key={state.code} to={statePath(state)}><strong>{state.name}</strong><span>View active institutions →</span></Link>)}</div><div className="center-action"><Link className="button secondary" to="/states">View all states</Link></div></div></section>

    <section className="section container"><div className="section-heading"><p className="eyebrow">Branch discovery</p><h2>Bank branches in major U.S. cities</h2><p>City pages group public branch records by institution so users can understand the local banking footprint before opening the official record.</p></div><div className="directory-grid">{cities.slice(0, 12).map((city) => <Link className="directory-card" key={`${city.stateCode}-${city.slug}`} to={cityPath(city)}><strong>{city.name}, {city.stateCode}</strong><span>Explore branch records →</span></Link>)}</div><div className="center-action"><Link className="button secondary" to="/cities">Browse city directory</Link></div></section>

    <section className="section section-dark"><div className="container two-column"><div><p className="eyebrow">Historical context</p><h2>A searchable bank-failure archive</h2><p>Review FDIC failure records by year, including the institution, failure date, reported pre-failure assets and the acquiring institution when available.</p><Link className="button light" to="/failures">Explore failure records</Link></div><div className="explanation-block dark-card"><h3>Failure history is not a prediction tool</h3><p>A past failure record describes a specific institution and event. It should not be used to label unrelated current banks or to predict that a bank will fail.</p><p>For current deposit-insurance questions, use the FDIC’s official tools and confirm that the legal institution name matches your account documents.</p></div></div></section>

    <div className="container"><Faq items={faq}/></div>
  </>;
}
