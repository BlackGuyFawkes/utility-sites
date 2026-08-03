import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import DataNotice from '../components/DataNotice';
import Loading from '../components/Loading';
import RecallCard from '../components/RecallCard';
import Seo from '../components/Seo';
import { fetchManufacturer } from '../lib/api';
import { manufacturerPath, shortText } from '../lib/format';
import { breadcrumbsSchema, datasetSchema } from '../lib/seo';

export default function ManufacturerPage() {
  const { manufacturer } = useParams();
  const name = decodeURIComponent(manufacturer);
  const [data, setData] = useState(null);
  useEffect(() => { let active = true; setData(null); fetchManufacturer(name, { limit: 50 }).then((result) => { if (active) setData(result); }); return () => { active = false; }; }, [name]);
  const path = manufacturerPath(name);
  const crumbs = [{ label: 'Home', to: '/' }, { label: 'Manufacturers', to: '/manufacturers' }, { label: name, to: path }];
  const total = data?.meta?.results?.total;
  return (
    <section className="container section">
      <Seo title={`${name} medical-device recalls`} description={shortText(`Browse FDA medical-device recall records that list ${name} as the recalling firm. Verify each product and recall number in the official source.`, 155)} path={path} noindex={data?.preview} schema={[breadcrumbsSchema(crumbs), datasetSchema({ name: `${name} medical-device recalls`, description: `Public openFDA recall records matching ${name}.`, path, temporalCoverage: '2015/..' })]} />
      <Breadcrumbs items={crumbs} />
      <div className="page-heading"><span className="eyebrow">Recalling-firm profile</span><h1>{name} medical-device recalls</h1><p>These records match the recalling-firm name in openFDA. Similar corporate names may be stored separately.</p></div>
      {!data ? <Loading /> : <>{data.preview && <DataNotice preview>Live data was unavailable. Fictional preview records are shown and this page is marked noindex.</DataNotice>}<DataNotice warning>Do not treat the record count as a safety ranking. It is not normalized for company size, products sold, units distributed, or years in operation.</DataNotice><div className="result-line"><strong>{Number.isFinite(Number(total)) ? Number(total).toLocaleString() : data.items.length} matching records</strong><Link to={`/search?q=${encodeURIComponent(name)}`}>Search this name</Link></div>{data.items.length ? <div className="recall-grid">{data.items.map((recall, index) => <RecallCard recall={recall} key={`${recall.recallNumber}-${index}`} />)}</div> : <div className="empty-state"><p>No matching recall records were returned for this exact name.</p></div>}</>}
      <section className="content-section"><h2>About the matching rule</h2><p>This page searches the FDA recalling-firm field. Legal entities, subsidiaries, former names, punctuation changes, and spelling differences can split related records across several pages.</p><div className="faq-card"><h2>Manufacturer page FAQ</h2><details><summary>Does a higher count mean a manufacturer is less safe?</summary><p>No. The raw count lacks the denominator needed for that conclusion.</p></details><details><summary>Why are unrelated products on the same page?</summary><p>A recalling firm can market many device categories, or the name may represent a distributor or business unit.</p></details></div></section>
    </section>
  );
}
