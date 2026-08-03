import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import DataNotice from '../components/DataNotice';
import Loading from '../components/Loading';
import RecallCard from '../components/RecallCard';
import Seo from '../components/Seo';
import { fetchRecalls } from '../lib/api';
import { breadcrumbsSchema, datasetSchema } from '../lib/seo';

export default function YearPage() {
  const { year } = useParams();
  const valid = /^20\d{2}$/.test(year) && Number(year) >= 2015 && Number(year) <= new Date().getFullYear();
  const [data, setData] = useState(null);
  useEffect(() => { if (!valid) return undefined; let active = true; setData(null); fetchRecalls({ year, limit: 50 }).then((result) => { if (active) setData(result); }); return () => { active = false; }; }, [year, valid]);
  if (!valid) return <section className="container section"><div className="error-card"><h1>Year not available</h1><Link className="button" to="/recalls">Browse recalls</Link></div></section>;
  const path = `/year/${year}`;
  const crumbs = [{ label: 'Home', to: '/' }, { label: 'Recalls', to: '/recalls' }, { label: year, to: path }];
  return (
    <section className="container section">
      <Seo title={`${year} medical-device recalls`} description={`Browse FDA medical-device recall records posted during ${year}.`} path={path} noindex={data?.preview} schema={[breadcrumbsSchema(crumbs), datasetSchema({ name: `${year} medical-device recalls`, description: `Recall records posted in ${year}.`, path, temporalCoverage: year })]} />
      <Breadcrumbs items={crumbs} />
      <div className="page-heading"><span className="eyebrow">Posting-year archive</span><h1>Medical-device recalls posted in {year}</h1><p>This archive groups records by the posting date available through the openFDA device recall endpoint.</p></div>
      <DataNotice warning>Posting year is not necessarily the year the problem began, the recall was initiated, or the recall was terminated.</DataNotice>
      {!data ? <Loading /> : <>{data.preview && <DataNotice preview>Live annual data was unavailable. Fictional preview records are shown and this page is marked noindex.</DataNotice>}{data.items.length ? <div className="recall-grid">{data.items.map((recall, index) => <RecallCard recall={recall} key={`${recall.recallNumber}-${index}`} />)}</div> : <div className="empty-state"><p>No records were returned for this posting year.</p></div>}</>}
    </section>
  );
}
