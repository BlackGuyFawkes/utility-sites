import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import BankCard from '../components/BankCard';
import StatusBanner from '../components/StatusBanner';
import { api } from '../lib/api';
import { states } from '../lib/catalog';

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || ''; const state = params.get('state') || ''; const sort = params.get('sort') || 'ASSET';
  const [form, setForm] = useState({ q, state, sort }); const [data, setData] = useState({ banks: [], total: 0 }); const [loading, setLoading] = useState(false); const [error, setError] = useState('');
  useEffect(() => { setForm({ q, state, sort }); setLoading(true); setError(''); api.searchBanks({ q, state, sort, limit: 48 }).then((result) => setData(result)).catch((e) => setError(e.message)).finally(() => setLoading(false)); }, [q, state, sort]);
  const submit = (event) => { event.preventDefault(); const next = {}; if (form.q.trim()) next.q = form.q.trim(); if (form.state) next.state = form.state; if (form.sort) next.sort = form.sort; setParams(next); };
  return <>
    <Seo title={q ? `Search results for ${q}` : 'Search U.S. Banks'} description="Search FDIC-insured institutions by name, certificate number and headquarters state." path="/search" noindex/>
    <div className="container"><Breadcrumbs items={[{ label: 'Search' }]}/><header className="page-header compact-header"><p className="eyebrow">Institution search</p><h1>Search FDIC bank records</h1><p>Use the legal name or FDIC certificate number for the most precise result.</p></header>
    <form className="filter-panel" onSubmit={submit}><label>Bank name or certificate<input value={form.q} onChange={(e) => setForm({ ...form, q: e.target.value })} placeholder="Example: community bank"/></label><label>Headquarters state<select value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })}><option value="">All states</option>{states.map((item) => <option value={item.code} key={item.code}>{item.name}</option>)}</select></label><label>Sort by<select value={form.sort} onChange={(e) => setForm({ ...form, sort: e.target.value })}><option value="ASSET">Assets</option><option value="DEP">Deposits</option><option value="OFFICES">Branches</option><option value="NAME">Name</option><option value="ROA">Return on assets</option></select></label><button className="button" type="submit">Search</button></form>
    {error && <StatusBanner mode="error" message={error}/>}<div className="results-heading"><h2>{loading ? 'Searching…' : `${Number(data.total || 0).toLocaleString()} matching institutions`}</h2><p>Results reflect the live public endpoint and may include names that differ from consumer-facing brands.</p></div><div className="card-grid three">{data.banks?.map((bank) => <BankCard bank={bank} key={bank.cert}/>)}</div>{!loading && !error && !data.banks?.length && <div className="empty-state panel"><h2>No institutions matched</h2><p>Try a shorter legal name, remove the state filter or enter an FDIC certificate number.</p></div>}
    </div>
  </>;
}
