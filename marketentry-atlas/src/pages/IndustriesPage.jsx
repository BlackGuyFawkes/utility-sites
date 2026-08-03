import { ArrowRight, BriefcaseBusiness } from '../components/icons';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import Seo from '../components/Seo';
import { INDUSTRIES } from '../data/industries';
import { industryPath } from '../lib/format';
import { breadcrumbsSchema } from '../lib/seo';

export default function IndustriesPage() {
  const [query, setQuery] = useState('');
  const categories = ['All', ...new Set(INDUSTRIES.map((item) => item.category))];
  const [category, setCategory] = useState('All');
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return INDUSTRIES.filter((industry) => (category === 'All' || industry.category === category) && (!needle || `${industry.label} ${industry.naics} ${industry.category}`.toLowerCase().includes(needle)));
  }, [query, category]);
  const crumbs = [{ to: '/', label: 'Home' }, { to: '/industries', label: 'Industries' }];
  return (
    <div className="container section">
      <Seo title="Local industry market research directory" description="Browse NAICS industry pages and open county-level establishment, employment, and payroll profiles." path="/industries" schema={breadcrumbsSchema(crumbs)} />
      <Breadcrumbs items={crumbs} />
      <header className="page-heading"><span className="eyebrow">Industry directory</span><h1>Local industry research</h1><p>Choose an industry, then open a county page to see its measured local footprint.</p></header>
      <label className="filter-field">Search industries<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Industry name or NAICS code" /></label>
      <div className="filter-pills category-pills" aria-label="Industry category">
        {categories.map((value) => <button type="button" key={value} className={category === value ? 'active' : ''} onClick={() => setCategory(value)}>{value}</button>)}
      </div>
      <div className="industry-grid section-sub">
        {filtered.map((industry) => (
          <Link className="industry-card" to={industryPath(industry)} key={industry.naics}>
            <BriefcaseBusiness size={22} />
            <span className="naics-badge">NAICS {industry.naics}</span>
            <h2>{industry.label}</h2>
            <p>{industry.description}</p>
            <span>Browse markets <ArrowRight size={16} /></span>
          </Link>
        ))}
      </div>
      {!filtered.length && <div className="empty-state">No industries match that filter.</div>}
    </div>
  );
}
