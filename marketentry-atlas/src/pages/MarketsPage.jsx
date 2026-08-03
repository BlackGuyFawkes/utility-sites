import { ArrowRight, MapPin } from '../components/icons';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import Seo from '../components/Seo';
import markets from '../data/markets.json';
import { marketPath } from '../lib/format';
import { breadcrumbsSchema } from '../lib/seo';

export default function MarketsPage() {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return markets.filter((market) => (type === 'all' || market.type === type) && (!needle || `${market.name} ${market.stateName} ${market.stateAbbr}`.toLowerCase().includes(needle)));
  }, [query, type]);
  const crumbs = [{ to: '/', label: 'Home' }, { to: '/markets', label: 'Markets' }];
  return (
    <div className="container section">
      <Seo title="U.S. local market directory" description="Browse city and county demographic profiles powered by American Community Survey five-year estimates." path="/markets" schema={breadcrumbsSchema(crumbs)} />
      <Breadcrumbs items={crumbs} />
      <header className="page-heading"><span className="eyebrow">Directory</span><h1>U.S. local markets</h1><p>Browse starter county and city profiles. Expand the catalog generator to publish thousands of Census geographies.</p></header>
      <div className="directory-controls">
        <label className="filter-field">Filter markets<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search city, county, or state" /></label>
        <div className="filter-pills" aria-label="Market type">
          {['all', 'county', 'place'].map((value) => <button type="button" key={value} className={type === value ? 'active' : ''} onClick={() => setType(value)}>{value === 'place' ? 'cities' : value}</button>)}
        </div>
      </div>
      <p className="result-count">{filtered.length} market{filtered.length === 1 ? '' : 's'}</p>
      <div className="directory-list">
        {filtered.map((market) => (
          <Link to={marketPath(market)} key={`${market.type}-${market.stateFips}-${market.geoCode}`}>
            <span className="directory-icon"><MapPin size={19} /></span>
            <span><strong>{market.name}, {market.stateAbbr}</strong><small>{market.type === 'place' ? 'City/place demographic profile' : 'County demographics and industry data'}</small></span>
            <ArrowRight size={18} />
          </Link>
        ))}
      </div>
      {!filtered.length && <div className="empty-state">No starter markets match that filter.</div>}
    </div>
  );
}
