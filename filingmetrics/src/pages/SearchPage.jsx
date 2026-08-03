import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import Loading from '../components/Loading';
import SearchBox from '../components/SearchBox';
import Seo from '../components/Seo';
import { searchCompanies } from '../lib/api';
import { slugify } from '../lib/format';

export default function SearchPage() {
  const [params] = useSearchParams();
  const query = params.get('q') || '';
  const [state, setState] = useState({ loading: Boolean(query), results: [], error: '' });

  useEffect(() => {
    if (!query) return setState({ loading: false, results: [], error: '' });
    const controller = new AbortController();
    setState({ loading: true, results: [], error: '' });
    searchCompanies(query, controller.signal)
      .then((data) => setState({ loading: false, results: data.results || [], error: '' }))
      .catch((error) => setState({ loading: false, results: [], error: error.message }));
    return () => controller.abort();
  }, [query]);

  return (
    <section className="section container">
      <Seo title={query ? `Search results for ${query}` : 'Search companies'} description="Search SEC filers by company name, ticker, or CIK." path={`/search${query ? `?q=${encodeURIComponent(query)}` : ''}`} noindex />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Search', to: '/search' }]} />
      <div className="page-heading"><h1>Search companies</h1><p>Use a company name, trading symbol, or CIK.</p></div>
      <SearchBox initialValue={query} large />
      {state.loading && <Loading label="Searching SEC company records" />}
      {state.error && <div className="error-card"><h2>Search unavailable</h2><p>{state.error}</p><p>Try the local <Link to="/companies">company directory</Link>.</p></div>}
      {!state.loading && query && !state.error && (
        <div className="search-results">
          <h2>{state.results.length} result{state.results.length === 1 ? '' : 's'} for “{query}”</h2>
          {state.results.map((company) => (
            <Link key={`${company.cik}-${company.ticker}`} to={`/company/${company.cik}/${slugify(company.name)}`}>
              <span className="ticker-badge">{company.ticker || '—'}</span>
              <span><strong>{company.name}</strong><small>{company.exchange || 'Exchange unavailable'} · CIK {company.cik}</small></span>
            </Link>
          ))}
          {!state.results.length && <p className="empty-state">No matching SEC filers were found.</p>}
        </div>
      )}
    </section>
  );
}
