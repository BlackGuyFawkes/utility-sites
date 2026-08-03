import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Seo from '../components/Seo';
import SearchBox from '../components/SearchBox';
import CollegeCard from '../components/CollegeCard';
import StatusBanner from '../components/StatusBanner';
import { colleges as localColleges } from '../lib/catalog';
import { searchColleges } from '../lib/api';

export default function SearchPage() {
  const [params] = useSearchParams();
  const query = params.get('q') || '';
  const state = (params.get('state') || '').toUpperCase();
  const [result, setResult] = useState({ colleges: [], source: 'mock', loading: Boolean(query || state), error: '' });

  const localResults = useMemo(() => localColleges.filter((college) => {
    const matchesQuery = !query || `${college.name} ${college.city}`.toLowerCase().includes(query.toLowerCase());
    const matchesState = !state || college.state === state;
    return matchesQuery && matchesState;
  }), [query, state]);

  useEffect(() => {
    const controller = new AbortController();
    if (!query && !state) { setResult({ colleges: localColleges, source: 'mock', loading: false, error: '' }); return () => controller.abort(); }
    setResult((current) => ({ ...current, loading: true, error: '' }));
    searchColleges({ query, state, signal: controller.signal })
      .then((data) => setResult({ colleges: data.results || [], source: 'live', loading: false, error: '' }))
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setResult({ colleges: localResults, source: 'mock', loading: false, error: 'Live data is unavailable; sample records are shown where available.' });
      });
    return () => controller.abort();
  }, [query, state, localResults]);

  return (
    <main className="container content-section">
      <Seo title={query ? `Search results for ${query}` : 'Search U.S. Colleges'} description="Search colleges and compare average net price, graduation rate, debt and post-college earnings." path={`/search${query ? `?q=${encodeURIComponent(query)}` : ''}`} noindex/>
      <div className="page-heading"><p className="eyebrow">College directory</p><h1>{query ? `Results for “${query}”` : 'Search U.S. colleges'}</h1><p>Use a college name or add a two-letter state filter to find official College Scorecard records.</p></div>
      <SearchBox initialValue={query} compact/>
      <div className="filter-row"><label>State <select value={state} onChange={(event) => { const next = new URLSearchParams(params); event.target.value ? next.set('state', event.target.value) : next.delete('state'); window.location.assign(`/search?${next}`); }}><option value="">All states</option>{['CA','FL','GA','IL','MA','NY','PA','TX','WA'].map((code) => <option key={code} value={code}>{code}</option>)}</select></label><span>{result.loading ? 'Loading…' : `${result.colleges.length} result${result.colleges.length === 1 ? '' : 's'}`}</span></div>
      {!result.loading && <StatusBanner source={result.source}/>} {result.error && <p className="notice">{result.error}</p>}
      {result.loading ? <div className="skeleton-grid">{Array.from({length:6}).map((_, index) => <div className="skeleton-card" key={index}/>)}</div> : result.colleges.length ? <div className="card-grid search-results">{result.colleges.map((college) => <CollegeCard key={college.id} college={college}/>)}</div> : <div className="empty-state"><h2>No matching colleges found</h2><p>Try a broader college name or remove the state filter.</p></div>}
    </main>
  );
}
