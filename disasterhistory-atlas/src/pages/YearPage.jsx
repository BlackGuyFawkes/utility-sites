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
import { years, yearPath } from '../lib/catalog';
import { formatNumber } from '../lib/format';

export default function YearPage() {
  const { year } = useParams(); const numericYear = Number(year); const valid = years.includes(numericYear); const [data, setData] = useState(null);
  useEffect(() => { if (valid) api.year(numericYear, 500).then(setData); }, [numericYear, valid]);
  if (!valid) return <div className="container empty-state"><h1>Year not available</h1><p>Choose a year from 1953 through the current archive year.</p><Link className="button" to="/years">Browse years</Link></div>;
  return <>
    <Seo title={`${numericYear} FEMA Disaster Declarations`} description={`Browse FEMA disaster declarations issued in ${numericYear}, including incident classifications, states and individual event profiles.`} path={yearPath(numericYear)}/>
    <div className="container"><Breadcrumbs items={[{ label: 'Years', to: '/years' }, { label: String(numericYear) }]}/><header className="page-header"><p className="eyebrow">Annual declaration archive</p><h1>FEMA declarations in {numericYear}</h1><p>Events are assigned to this page using the official declaration date. Incidents can begin in an earlier calendar year or continue after the declaration.</p></header>{data?.preview && <StatusBanner mode="preview" message="The live API was unavailable, so only matching example records are shown."/>}
    <div className="metric-grid three"><MetricCard label="Unique disasters" value={formatNumber(data?.totalDisasters)} note="Grouped by disaster number" icon={<AlertIcon/>}/><MetricCard label="Designation rows" value={formatNumber(data?.totalRecords)} note="Affected-area records" icon={<MapPinIcon/>}/><MetricCard label="Records analysed" value={formatNumber(data?.recordsAnalysed)} note={data?.truncated ? 'API page limit reached' : 'Available matching rows'}/></div>
    <section className="section two-column chart-section"><div><div className="section-heading"><p className="eyebrow">Incident mix</p><h2>Declaration types in {numericYear}</h2></div><HazardBars rows={data?.hazards || []}/></div><div><div className="section-heading"><p className="eyebrow">Geography</p><h2>States in the analysed records</h2></div><HazardBars rows={(data?.states || []).map((item) => ({ name: item.state, count: item.count }))}/></div></section>
    <section className="section"><div className="section-heading"><p className="eyebrow">Event directory</p><h2>Disasters declared in {numericYear}</h2></div><div className="card-grid three">{(data?.disasters || []).map((item) => <DisasterCard disaster={item} key={item.disasterNumber}/>)}</div>{data && !data.disasters?.length && <div className="panel empty-inline">No declarations were returned for this year.</div>}</section>{data?.truncated && <StatusBanner mode="info" message="The annual page reached the live API page limit. Use OpenFEMA bulk downloads for complete statistical analysis."/>}<SourceNotice/></div>
  </>;
}
