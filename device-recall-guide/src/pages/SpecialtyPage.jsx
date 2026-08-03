import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import DataNotice from '../components/DataNotice';
import Loading from '../components/Loading';
import RecallCard from '../components/RecallCard';
import Seo from '../components/Seo';
import { fetchRecalls } from '../lib/api';
import { panelBySlug } from '../data/panels';
import { breadcrumbsSchema, datasetSchema } from '../lib/seo';

export default function SpecialtyPage() {
  const { specialtySlug } = useParams();
  const panel = panelBySlug(specialtySlug);
  const [data, setData] = useState(null);
  useEffect(() => { if (!panel) return undefined; let active = true; setData(null); fetchRecalls({ specialty: panel.name, limit: 50 }).then((result) => { if (active) setData(result); }); return () => { active = false; }; }, [panel?.code]);
  if (!panel) return <section className="container section"><div className="error-card"><h1>Specialty not found</h1><Link className="button" to="/specialties">View specialties</Link></div></section>;
  const path = `/specialty/${panel.slug}`;
  const crumbs = [{ label: 'Home', to: '/' }, { label: 'Specialties', to: '/specialties' }, { label: panel.name, to: path }];
  return (
    <section className="container section">
      <Seo title={`${panel.name} medical-device recalls`} description={`Browse public FDA medical-device recall records associated with the ${panel.name} specialty panel.`} path={path} noindex={data?.preview} schema={[breadcrumbsSchema(crumbs), datasetSchema({ name: `${panel.name} medical-device recalls`, description: panel.description, path, temporalCoverage: '2015/..' })]} />
      <Breadcrumbs items={crumbs} />
      <div className="page-heading"><span className="eyebrow">FDA panel {panel.code}</span><h1>{panel.name} medical-device recalls</h1><p>{panel.description}</p></div>
      <DataNotice warning>Specialty tagging depends on harmonized product information and may be incomplete. Use product codes and record-level identifiers for confirmation.</DataNotice>
      {!data ? <Loading /> : <>{data.preview && <DataNotice preview>Live specialty data was unavailable. Fictional preview records are shown and this page is marked noindex.</DataNotice>}{data.items.length ? <div className="recall-grid">{data.items.map((recall, index) => <RecallCard recall={recall} key={`${recall.recallNumber}-${index}`} />)}</div> : <div className="empty-state"><p>No matching records were returned through this specialty filter.</p></div>}</>}
      <section className="content-section"><h2>About this specialty panel</h2><p>{panel.description} The panel groups generic device categories; it does not imply that every recall on this page concerns the same procedure, diagnosis, or level of risk.</p><p>Browse the <Link to="/product-codes">product-code directory</Link> for more precise device-category pages.</p></section>
    </section>
  );
}
