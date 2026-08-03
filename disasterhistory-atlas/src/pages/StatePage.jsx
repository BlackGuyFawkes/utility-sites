import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import DisasterCard from '../components/DisasterCard';
import MetricCard from '../components/MetricCard';
import HazardBars from '../components/HazardBars';
import StatusBanner from '../components/StatusBanner';
import SourceNotice from '../components/SourceNotice';
import { AlertIcon, CalendarIcon, MapPinIcon } from '../components/Icons';
import { api } from '../lib/api';
import { counties, countyPath, stateBySlug, statePath } from '../lib/catalog';
import { formatNumber } from '../lib/format';

export default function StatePage() {
  const { slug } = useParams(); const state = stateBySlug(slug); const [data, setData] = useState(null);
  useEffect(() => { if (state) api.state(state.code, 300).then(setData); }, [state?.code]);
  if (!state) return <div className="container empty-state"><h1>State not found</h1><p>The requested state directory does not exist.</p><Link className="button" to="/states">Browse states</Link></div>;
  const localCounties = counties.filter((item) => item.stateCode === state.code).slice(0, 12);
  return <>
    <Seo title={`${state.name} FEMA Disaster History`} description={`Explore FEMA disaster declarations in ${state.name}, including incident types, declaration years, recent events and designated county records.`} path={statePath(state)}/>
    <div className="container"><Breadcrumbs items={[{ label: 'States', to: '/states' }, { label: state.name }]}/><header className="page-header"><p className="eyebrow">State disaster history</p><h1>FEMA declarations in {state.name}</h1><p>Unique event profiles are grouped by disaster number. Counts based on designated-area rows are shown separately to avoid treating one multi-county disaster as many different events.</p></header>
    {data?.preview && <StatusBanner mode="preview" message="The live OpenFEMA request was unavailable, so this page is showing a small example dataset."/>}
    <div className="metric-grid three"><MetricCard label="Unique disasters" value={formatNumber(data?.totalDisasters)} note="Grouped by disaster number" icon={<AlertIcon/>}/><MetricCard label="Designation records" value={formatNumber(data?.totalRecords)} note="County or area rows" icon={<MapPinIcon/>}/><MetricCard label="Records analysed" value={formatNumber(data?.recordsAnalysed)} note={data?.truncated ? 'API page limit reached' : 'Available matching rows'} icon={<CalendarIcon/>}/></div>
    <section className="section two-column chart-section"><div><div className="section-heading"><p className="eyebrow">Most common classifications</p><h2>Incident types in the analysed records</h2><p>These counts describe grouped unique disaster numbers in the records returned for this page.</p></div><HazardBars rows={data?.hazards || []}/></div><div><div className="section-heading"><p className="eyebrow">Local drill-down</p><h2>County pages in {state.name}</h2></div><div className="directory-grid mini-directory">{localCounties.map((county) => <Link className="directory-card" key={county.slug} to={countyPath(county)}><strong>{county.name} County</strong><span>View local history →</span></Link>)}</div>{!localCounties.length && <p className="panel empty-inline">Run the catalog generator to add county routes for this state.</p>}</div></section>
    <section className="section"><div className="section-heading split"><div><p className="eyebrow">Recent declarations</p><h2>Events affecting {state.name}</h2><p>The profile page for each disaster includes all matching designated areas returned by OpenFEMA.</p></div><Link className="button secondary" to={`/search?state=${state.code}`}>Search {state.code}</Link></div><div className="card-grid three">{(data?.disasters || []).slice(0, 30).map((item) => <DisasterCard key={item.disasterNumber} disaster={item}/>)}</div>{data && !data.disasters?.length && <div className="panel empty-inline">No matching records were returned.</div>}</section>
    {data?.truncated && <StatusBanner mode="info" message="This state has more matching designated-area rows than the live page request analysed. Unique-event totals shown here apply to the returned rows; use the bulk dataset for exhaustive analysis."/>}
    <SourceNotice/></div>
  </>;
}
