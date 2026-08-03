import { ArrowRight, BriefcaseBusiness, MapPin } from '../components/icons';
import { Link, useSearchParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import SearchBox from '../components/SearchBox';
import Seo from '../components/Seo';
import { INDUSTRIES } from '../data/industries';
import markets from '../data/markets.json';
import { industryPath, marketPath } from '../lib/format';

export default function SearchPage() {
  const [params] = useSearchParams();
  const query = (params.get('q') || '').trim();
  const needle = query.toLowerCase();
  const marketResults = query ? markets.filter((market) => `${market.name} ${market.stateName} ${market.stateAbbr} ${market.type}`.toLowerCase().includes(needle)).slice(0, 30) : [];
  const industryResults = query ? INDUSTRIES.filter((industry) => `${industry.label} ${industry.naics} ${industry.category} ${industry.description}`.toLowerCase().includes(needle)).slice(0, 30) : [];
  const crumbs = [{ to: '/', label: 'Home' }, { to: '/search', label: 'Search' }];
  return (
    <div className="container section">
      <Seo title={query ? `Search results for ${query}` : 'Search markets and industries'} description="Search the MarketEntry Atlas directory." path={query ? `/search?q=${encodeURIComponent(query)}` : '/search'} noindex />
      <Breadcrumbs items={crumbs} />
      <header className="page-heading"><h1>Search MarketEntry Atlas</h1><p>Find a city, county, state, industry name, or NAICS code.</p></header>
      <SearchBox initialValue={query} />
      {!query && <div className="empty-state section-sub">Enter a market or industry above.</div>}
      {query && <>
        <section className="section-sub"><h2>Markets ({marketResults.length})</h2><div className="search-results">{marketResults.map((market) => <Link to={marketPath(market)} key={`${market.type}-${market.stateFips}-${market.geoCode}`}><span className="directory-icon"><MapPin size={19} /></span><span><strong>{market.name}, {market.stateAbbr}</strong><small>{market.type}</small></span><ArrowRight size={18} /></Link>)}</div>{!marketResults.length && <p className="muted">No market matches.</p>}</section>
        <section className="section-sub"><h2>Industries ({industryResults.length})</h2><div className="search-results">{industryResults.map((industry) => <Link to={industryPath(industry)} key={industry.naics}><span className="directory-icon"><BriefcaseBusiness size={19} /></span><span><strong>{industry.label}</strong><small>NAICS {industry.naics} · {industry.category}</small></span><ArrowRight size={18} /></Link>)}</div>{!industryResults.length && <p className="muted">No industry matches.</p>}</section>
      </>}
    </div>
  );
}
