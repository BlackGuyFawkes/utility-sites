import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import DisasterCard from '../components/DisasterCard';
import StatusBanner from '../components/StatusBanner';
import { api } from '../lib/api';
import { hazards, states } from '../lib/catalog';

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || ''; const state = params.get('state') || ''; const type = params.get('type') || '';
  const [form, setForm] = useState({ q, state, type }); const [data, setData] = useState({ disasters: [], total: 0 }); const [loading, setLoading] = useState(false); const [error, setError] = useState('');
  useEffect(() => { setForm({ q, state, type }); setLoading(true); setError(''); api.search({ q, state, type, limit: 60 }).then(setData).catch((e) => setError(e.message)).finally(() => setLoading(false)); }, [q, state, type]);
  const submit = (event) => { event.preventDefault(); const next = {}; if (form.q.trim()) next.q = form.q.trim(); if (form.state) next.state = form.state; if (form.type) next.type = form.type; setParams(next); };
  return <>
    <Seo title={q ? `Search results for ${q}` : 'Search FEMA Disaster Declarations'} description="Search public FEMA declaration records by disaster number, title, state and incident type." path={`/search${params.toString() ? `?${params}` : ''}`} noindex/>
    <div className="container"><Breadcrumbs items={[{ label: 'Search' }]}/><header className="page-header compact-header"><p className="eyebrow">Declaration search</p><h1>Find a FEMA disaster record</h1><p>Searches are query-driven and intentionally excluded from the sitemap. Substantive event, state, county, hazard and year pages are indexable.</p></header>
    <form className="filter-panel" onSubmit={submit}><label>Search term<input value={form.q} onChange={(e) => setForm({ ...form, q: e.target.value })} placeholder="Title or disaster number"/></label><label>State<select value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })}><option value="">All states</option>{states.map((item) => <option value={item.code} key={item.code}>{item.name}</option>)}</select></label><label>Incident type<select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}><option value="">All types</option>{hazards.map((item) => <option value={item.name} key={item.slug}>{item.name}</option>)}</select></label><button className="button" type="submit">Search records</button></form>
    {error && <StatusBanner mode="error" message={error}/>} {data.preview && <StatusBanner mode="preview" message="Live API data could not be reached in this environment, so the search is using a small example dataset."/>}
    <div className="results-heading"><h2>{loading ? 'Searching…' : `${Number(data.total || data.disasters.length).toLocaleString()} matching record${Number(data.total || data.disasters.length) === 1 ? '' : 's'}`}</h2><p>Multiple designated-area rows are grouped into unique disaster profiles when possible.</p></div>
    <div className="card-grid three">{data.disasters.map((item) => <DisasterCard disaster={item} key={item.disasterNumber}/>)}</div>{!loading && !data.disasters.length && <div className="panel empty-inline"><h2>No matching declarations found</h2><p>Try a broader title, a disaster number, or remove one of the filters.</p></div>}
    </div>
  </>;
}
