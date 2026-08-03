import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import DataNotice from '../components/DataNotice';
import Loading from '../components/Loading';
import RecallCard from '../components/RecallCard';
import Seo from '../components/Seo';
import { ExternalLink } from '../components/icons';
import { fetchProductCode } from '../lib/api';
import { classLabel, productCodePath, shortText } from '../lib/format';
import { breadcrumbsSchema, datasetSchema } from '../lib/seo';

export default function ProductCodePage() {
  const { productCode } = useParams();
  const code = String(productCode || '').toUpperCase();
  const [data, setData] = useState(null);
  useEffect(() => { let active = true; setData(null); fetchProductCode(code, { limit: 50 }).then((result) => { if (active) setData(result); }); return () => { active = false; }; }, [code]);
  const classification = data?.classification?.[0];
  const path = productCodePath(code, classification?.deviceName);
  const title = classification?.deviceName ? `${classification.deviceName} recalls (${code})` : `FDA product code ${code} recalls`;
  const crumbs = [{ label: 'Home', to: '/' }, { label: 'Product codes', to: '/product-codes' }, { label: code, to: path }];
  const total = data?.meta?.results?.total;
  return (
    <section className="container section">
      <Seo title={title} description={shortText(`FDA classification context and medical-device recall records for product code ${code}${classification?.deviceName ? `, ${classification.deviceName}` : ''}.`, 155)} path={path} noindex={data?.preview || !classification} schema={[breadcrumbsSchema(crumbs), datasetSchema({ name: title, description: `Recall and classification data for FDA product code ${code}.`, path, temporalCoverage: '2015/..' })]} />
      <Breadcrumbs items={crumbs} />
      <div className="page-heading"><span className="eyebrow">FDA product code {code}</span><h1>{classification?.deviceName || `Medical-device recalls for code ${code}`}</h1><p>Product-code pages connect a generic FDA device category to matching public recall records.</p></div>
      {!data ? <Loading /> : <>{data.preview && <DataNotice preview>Live FDA data was unavailable. This page contains no verified classification record and is marked noindex.</DataNotice>}{classification ? <div className="summary-card classification-card"><h2>Classification context</h2><dl><div><dt>Product code</dt><dd>{classification.productCode || code}</dd></div><div><dt>Device class</dt><dd>{classLabel(classification.deviceClass)}</dd></div><div><dt>Medical specialty</dt><dd>{classification.medicalSpecialty || 'Not listed'}</dd></div><div><dt>Regulation number</dt><dd>{classification.regulationNumber || 'Not listed'}</dd></div></dl>{classification.definition && <p>{classification.definition}</p>}{data.classificationSourceUrl && <a href={data.classificationSourceUrl} target="_blank" rel="noreferrer">Open classification query <ExternalLink size={15} /></a>}</div> : <DataNotice warning>No classification record was returned for this code. Check the code and verify it in the official FDA Product Classification Database.</DataNotice>}<div className="result-line"><strong>{Number.isFinite(Number(total)) ? Number(total).toLocaleString() : data.items.length} matching recall records</strong><Link to={`/recalls?productCode=${encodeURIComponent(code)}`}>Filter directory</Link></div>{data.items.length ? <div className="recall-grid">{data.items.map((recall, index) => <RecallCard recall={recall} key={`${recall.recallNumber}-${index}`} />)}</div> : <div className="empty-state"><p>No recall records were returned for this product code.</p></div>}</>}
      <section className="content-section"><h2>How to use this page</h2><p>The product code describes a generic device category. It does not mean that every device in that category is recalled. Match the specific product, manufacturer, model, and affected code information in each record.</p><div className="faq-card"><h2>Product-code FAQ</h2><details><summary>Can one recall include more than one product code?</summary><p>Yes. Recall events and related records can cover multiple devices or product categories.</p></details><details><summary>Does the regulatory class describe the recall severity?</summary><p>No. Device class concerns regulatory controls for the device type, not the health-hazard class assigned to a specific recall.</p></details></div></section>
    </section>
  );
}
