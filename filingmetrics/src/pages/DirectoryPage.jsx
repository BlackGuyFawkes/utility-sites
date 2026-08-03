import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import Seo from '../components/Seo';
import companiesSeed from '../data/companies.json';

export default function DirectoryPage() {
  const [companies, setCompanies] = useState(companiesSeed);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    fetch('/data/companies.json').then((r) => r.json()).then(setCompanies).catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    const query = filter.trim().toLowerCase();
    if (!query) return companies;
    return companies.filter((company) => `${company.name} ${company.ticker} ${company.cik}`.toLowerCase().includes(query));
  }, [companies, filter]);

  return (
    <section className="section container">
      <Seo title="Public company directory" description="Browse public-company profiles and official SEC EDGAR filing data by company name, ticker, and CIK." path="/companies" />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Companies', to: '/companies' }]} />
      <div className="page-heading"><span className="eyebrow">Company directory</span><h1>Browse SEC filers</h1><p>Open a company profile to review standardized facts and recent filings.</p></div>
      <label className="filter-field">Filter this directory<input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Name, ticker, or CIK" /></label>
      <div className="directory-list">
        {filtered.map((company) => (
          <Link key={company.cik} to={`/company/${company.cik}/${company.slug}`}>
            <span className="ticker-badge">{company.ticker || '—'}</span>
            <span><strong>{company.name}</strong><small>{company.exchange || 'Exchange unavailable'} · CIK {company.cik}</small></span>
          </Link>
        ))}
      </div>
      {!filtered.length && <p className="empty-state">No companies in the local catalog match that filter.</p>}
    </section>
  );
}
