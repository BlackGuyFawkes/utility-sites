import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import DisasterCard from '../components/DisasterCard';
import StatusBanner from '../components/StatusBanner';
import { api } from '../lib/api';
import { years, yearPath } from '../lib/catalog';

export default function DisastersPage() {
  const [data, setData] = useState({ disasters: [] });
  useEffect(() => { api.recent(60).then(setData); }, []);
  return <>
    <Seo title="Recent FEMA Disaster Declarations" description="Browse recent FEMA major disaster, emergency and fire management declarations with incident dates, affected areas and official source context." path="/disasters"/>
    <div className="container"><Breadcrumbs items={[{ label: 'Disasters' }]}/><header className="page-header"><p className="eyebrow">Declaration directory</p><h1>Recent FEMA disaster declarations</h1><p>Each card represents a unique disaster number. Open a profile to see the full list of designated areas and declared assistance programs returned by OpenFEMA.</p></header>{data.preview && <StatusBanner mode="preview" message="Example records are being shown because the live function is unavailable in this preview environment."/>}<div className="card-grid three">{data.disasters.map((item) => <DisasterCard disaster={item} key={item.disasterNumber}/>)}</div>
    <section className="section"><div className="section-heading"><p className="eyebrow">Historical archive</p><h2>Browse by declaration year</h2><p>Year pages provide a more stable route structure for historical research than an open-ended search result.</p></div><div className="year-grid">{years.slice(0, 24).map((year) => <Link key={year} to={yearPath(year)}>{year}</Link>)}</div></section></div>
  </>;
}
