import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import { counties, countyPath, states } from '../lib/catalog';

export default function CountiesPage() {
  const [query, setQuery] = useState(''); const [state, setState] = useState('');
  const filtered = useMemo(() => counties.filter((item) => !state || item.stateCode === state).filter((item) => !query || `${item.name} ${item.stateName} ${item.stateCode}`.toLowerCase().includes(query.toLowerCase())), [query, state]);
  return <>
    <Seo title="FEMA Disaster History by County" description="Browse county-level FEMA declaration histories and selected NFIP public-record context across major U.S. counties." path="/counties"/>
    <div className="container"><Breadcrumbs items={[{ label: 'Counties' }]}/><header className="page-header"><p className="eyebrow">County directory</p><h1>Local disaster declaration history</h1><p>County pages match the official OpenFEMA designated-area name and combine unique disaster profiles with carefully labeled flood-claim context.</p></header>
    <div className="filter-panel county-filter"><label>Find a county<input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="County or state name"/></label><label>State<select value={state} onChange={(e) => setState(e.target.value)}><option value="">All states</option>{states.map((item) => <option value={item.code} key={item.code}>{item.name}</option>)}</select></label><div className="filter-summary"><strong>{filtered.length.toLocaleString()}</strong><span>catalog pages</span></div></div>
    <div className="directory-grid large-directory">{filtered.map((county) => <Link className="directory-card" key={`${county.stateCode}-${county.slug}`} to={countyPath(county)}><strong>{county.name} County</strong><span>{county.stateName} · FIPS {county.fips}</span><span>View declaration history →</span></Link>)}</div>{!filtered.length && <div className="panel empty-inline"><h2>No catalog match</h2><p>Try removing the state filter or searching a broader county name.</p></div>}
    <section className="section"><div className="context-callout"><strong>Scaling to every county</strong><p>The included launch catalog provides representative high-demand counties. Run <code>npm run generate:catalog</code> to derive thousands of county routes from current OpenFEMA designated-area records before a large programmatic launch.</p></div></section></div>
  </>;
}
