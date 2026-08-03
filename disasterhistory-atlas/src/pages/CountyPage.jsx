import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import DisasterCard from '../components/DisasterCard';
import MetricCard from '../components/MetricCard';
import HazardBars from '../components/HazardBars';
import StatusBanner from '../components/StatusBanner';
import SourceNotice from '../components/SourceNotice';
import { AlertIcon, MapPinIcon, WaterIcon } from '../components/Icons';
import { api } from '../lib/api';
import { countyBySlug, countyPath, stateByCode, statePath } from '../lib/catalog';
import { formatMoney, formatNumber } from '../lib/format';

export default function CountyPage() {
  const { state: stateParam, slug } = useParams(); const county = countyBySlug(stateParam, slug); const [data, setData] = useState(null);
  useEffect(() => { if (county) api.county(county, 500).then(setData); }, [county?.fips]);
  if (!county) return <div className="container empty-state"><h1>County not found</h1><p>This county is not in the current route catalog.</p><Link className="button" to="/counties">Browse counties</Link></div>;
  const state = stateByCode(county.stateCode); const flood = data?.flood || {};
  return <>
    <Seo title={`${county.name} County, ${county.stateCode} FEMA Disaster History`} description={`Explore FEMA disaster declarations affecting ${county.name} County, ${county.stateName}, plus selected public NFIP claim context and source limitations.`} path={countyPath(county)}/>
    <div className="container"><Breadcrumbs items={[{ label: 'Counties', to: '/counties' }, { label: `${county.name}, ${county.stateCode}` }]}/><header className="page-header"><p className="eyebrow">County disaster history</p><h1>{county.name} County, {county.stateCode}</h1><p>Official declarations matching “{county.apiArea}” are grouped by disaster number. Flood claim statistics are calculated only from the public records retrieved for the county FIPS code.</p></header>
    {data?.preview && <StatusBanner mode="preview" message="Live OpenFEMA data is unavailable in this preview, so this page is using example declaration records and no simulated flood-payment totals."/>}
    <div className="metric-grid six"><MetricCard label="Unique declarations" value={formatNumber(data?.totalDisasters)} note="Grouped by disaster number" icon={<AlertIcon/>}/><MetricCard label="Designation rows" value={formatNumber(data?.totalRecords)} note="Matching county-area records" icon={<MapPinIcon/>}/><MetricCard label="NFIP claim records" value={formatNumber(flood.totalClaims)} note="Metadata count, when available" icon={<WaterIcon/>}/><MetricCard label="Claims analysed" value={formatNumber(flood.recordsAnalysed)} note={flood.partial ? 'Partial API sample' : 'Retrieved records'} icon={<WaterIcon/>}/><MetricCard label="Building payments" value={formatMoney(flood.paidBuilding, true)} note={flood.partial ? 'Sum of analysed sample' : 'Sum of retrieved records'}/><MetricCard label="Contents payments" value={formatMoney(flood.paidContents, true)} note={flood.partial ? 'Sum of analysed sample' : 'Sum of retrieved records'}/></div>
    {flood.partial && <StatusBanner mode="info" message={`The NFIP endpoint reported ${formatNumber(flood.totalClaims)} matching claims, while this page analysed ${formatNumber(flood.recordsAnalysed)} records. Payment sums are therefore partial and must not be treated as county totals.`}/>} 
    <section className="section two-column chart-section"><div><div className="section-heading"><p className="eyebrow">Incident mix</p><h2>Common declaration types</h2><p>Counts represent unique disaster numbers in the declaration records returned for this county page.</p></div><HazardBars rows={data?.hazards || []}/></div><div className="warning-section"><h2>What the flood data means</h2><p>NFIP claim records represent claims in the National Flood Insurance Program, not every flood loss. Redaction, missing fields, policy participation and the API record limit affect what can be summarized.</p><p>Do not use this page as a flood-zone determination, property appraisal, insurance quote or prediction of future loss.</p></div></section>
    <section className="section"><div className="section-heading split"><div><p className="eyebrow">Federal declarations</p><h2>Disasters affecting {county.name} County</h2><p>Open an event to view its full timeline, programs and all designated areas.</p></div>{state && <Link className="button secondary" to={statePath(state)}>View {state.name}</Link>}</div><div className="card-grid three">{(data?.disasters || []).map((item) => <DisasterCard disaster={item} key={item.disasterNumber}/>)}</div>{data && !data.disasters?.length && <div className="panel empty-inline">No matching declaration records were returned for the exact designated-area name.</div>}</section>
    <SourceNotice dataset="OpenFEMA Disaster Declarations Summaries v2 and FIMA NFIP Redacted Claims v2">Declaration history and NFIP claims serve different purposes. The declaration data describes federal actions; the claims dataset contains redacted insurance transactions. Neither dataset establishes present property-level hazard or insurance eligibility.</SourceNotice></div>
  </>;
}
