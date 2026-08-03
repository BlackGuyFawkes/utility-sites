import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import DataNotice from '../components/DataNotice';
import Loading from '../components/Loading';
import RecallCard from '../components/RecallCard';
import Seo from '../components/Seo';
import { classBySlug } from '../data/panels';
import { fetchRecalls } from '../lib/api';
import { breadcrumbsSchema, datasetSchema } from '../lib/seo';

export default function ClassPage() {
  const { classSlug } = useParams();
  const deviceClass = classBySlug(classSlug);
  const [data, setData] = useState(null);
  useEffect(() => { if (!deviceClass) return undefined; let active = true; setData(null); fetchRecalls({ class: deviceClass.code, limit: 50 }).then((result) => { if (active) setData(result); }); return () => { active = false; }; }, [deviceClass?.code]);
  if (!deviceClass) return <section className="container section"><div className="error-card"><h1>Device class not found</h1><Link className="button" to="/recalls">Browse recalls</Link></div></section>;
  const path = `/class/${deviceClass.slug}`;
  const crumbs = [{ label: 'Home', to: '/' }, { label: 'Recalls', to: '/recalls' }, { label: deviceClass.label, to: path }];
  return (
    <section className="container section">
      <Seo title={`${deviceClass.label} medical-device recalls`} description={`Browse public FDA recall records for ${deviceClass.label} medical device types and understand the limits of the class filter.`} path={path} noindex={data?.preview} schema={[breadcrumbsSchema(crumbs), datasetSchema({ name: `${deviceClass.label} medical-device recalls`, description: deviceClass.description, path, temporalCoverage: '2015/..' })]} />
      <Breadcrumbs items={crumbs} />
      <div className="page-heading"><span className="eyebrow">FDA device class</span><h1>{deviceClass.label} medical-device recalls</h1><p>{deviceClass.description}</p></div>
      <DataNotice warning>Device class is not recall class. This page filters the regulatory class of the device type when that field is available.</DataNotice>
      {!data ? <Loading /> : <>{data.preview && <DataNotice preview>Live class data was unavailable. Fictional preview records are shown and this page is marked noindex.</DataNotice>}{data.items.length ? <div className="recall-grid">{data.items.map((recall, index) => <RecallCard recall={recall} key={`${recall.recallNumber}-${index}`} />)}</div> : <div className="empty-state"><p>No matching records were returned through this device-class filter.</p></div>}</>}
      <section className="content-section"><h2>What {deviceClass.label} means</h2><p>{deviceClass.description} The classification applies to a generic device type and should not be used as a shortcut for judging a specific recall action.</p><p>Use the <Link to="/methodology">methodology</Link> page for grouping and interpretation rules.</p></section>
    </section>
  );
}
