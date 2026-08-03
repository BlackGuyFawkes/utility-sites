import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import DisasterCard from '../components/DisasterCard';
import MetricCard from '../components/MetricCard';
import HazardBars from '../components/HazardBars';
import StatusBanner from '../components/StatusBanner';
import SourceNotice from '../components/SourceNotice';
import { AlertIcon, MapPinIcon } from '../components/Icons';
import { api } from '../lib/api';
import { hazardBySlug, hazardPath } from '../lib/catalog';
import { formatNumber } from '../lib/format';

export default function HazardPage() {
  const { slug } = useParams(); const hazard = hazardBySlug(slug); const [data, setData] = useState(null);
  useEffect(() => { if (hazard) api.hazard(hazard.name, 500).then(setData); }, [hazard?.name]);
  if (!hazard) return <div className="container empty-state"><h1>Hazard not found</h1><p>The requested incident-type directory does not exist.</p><Link className="button" to="/hazards">Browse hazards</Link></div>;
  return <>
    <Seo title={`${hazard.name} FEMA Disaster Declarations`} description={`Explore FEMA ${hazard.name.toLowerCase()} declarations by state and year, with recent event profiles and transparent source limitations.`} path={hazardPath(hazard)}/>
    <div className="container"><Breadcrumbs items={[{ label: 'Hazards', to: '/hazards' }, { label: hazard.name }]}/><header className="page-header"><p className="eyebrow">Incident-type history</p><h1>{hazard.name} declarations</h1><p>{hazard.description} The page groups designated-area rows into unique disaster numbers before displaying events.</p></header>{data?.preview && <StatusBanner mode="preview" message="A small example dataset is shown because the live OpenFEMA function is unavailable."/>}
    <div className="metric-grid three"><MetricCard label="Unique disasters" value={formatNumber(data?.totalDisasters)} note="Grouped events analysed" icon={<AlertIcon/>}/><MetricCard label="Designation rows" value={formatNumber(data?.totalRecords)} note="Source records matching type" icon={<MapPinIcon/>}/><MetricCard label="Records analysed" value={formatNumber(data?.recordsAnalysed)} note={data?.truncated ? 'API page limit reached' : 'Available matching rows'}/></div>
    <section className="section two-column chart-section"><div><div className="section-heading"><p className="eyebrow">Geographic distribution</p><h2>States in the analysed records</h2><p>Counts show unique disaster numbers by state within the returned records.</p></div><HazardBars rows={(data?.states || []).map((item) => ({ name: item.state, count: item.count }))} label="Disasters"/></div><div className="context-callout"><strong>Classification caution</strong><p>Events with similar physical impacts can be recorded under different incident types. For example, a tornado may be part of a broader “Severe Storm” declaration. Treat this directory as source classification, not a complete hazard inventory.</p></div></section>
    <section className="section"><div className="section-heading"><p className="eyebrow">Event profiles</p><h2>Recent {hazard.name.toLowerCase()} declarations</h2></div><div className="card-grid three">{(data?.disasters || []).map((item) => <DisasterCard disaster={item} key={item.disasterNumber}/>)}</div></section>{data?.truncated && <StatusBanner mode="info" message="The page analysed the maximum live request size. Use the bulk dataset before publishing claims about all historical records."/>}<SourceNotice/></div>
  </>;
}
