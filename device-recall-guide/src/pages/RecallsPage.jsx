import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AdSlot from '../components/AdSlot';
import DataNotice from '../components/DataNotice';
import Loading from '../components/Loading';
import RecallCard from '../components/RecallCard';
import Seo from '../components/Seo';
import { DEVICE_CLASSES, RECALL_STATUSES, YEARS } from '../data/panels';
import { fetchRecalls } from '../lib/api';
import { datasetSchema } from '../lib/seo';

export default function RecallsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState(null);
  const filters = {
    q: searchParams.get('q') || '',
    class: searchParams.get('class') || '',
    status: searchParams.get('status') || '',
    year: searchParams.get('year') || '',
    productCode: searchParams.get('productCode') || '',
    manufacturer: searchParams.get('manufacturer') || '',
    limit: 24,
  };

  useEffect(() => {
    let active = true;
    setData(null);
    fetchRecalls(filters).then((result) => { if (active) setData(result); });
    return () => { active = false; };
  }, [filters.q, filters.class, filters.status, filters.year, filters.productCode, filters.manufacturer]);

  function update(name, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(name, value); else next.delete(name);
    setSearchParams(next);
  }

  const hasFilters = Boolean(filters.q || filters.class || filters.status || filters.year || filters.productCode || filters.manufacturer);
  const noindex = hasFilters || Boolean(data?.preview);
  const total = data?.meta?.results?.total;
  return (
    <>
      <Seo
        title="FDA medical-device recall directory"
        description="Browse and filter public FDA medical-device recall records by class, status, posting year, product, or manufacturer."
        path="/recalls"
        noindex={noindex}
        schema={datasetSchema({ name: 'FDA medical-device recall directory', description: 'Public medical-device recall records organized from openFDA.', path: '/recalls', temporalCoverage: '2015/..' })}
      />
      <section className="container section">
        <div className="page-heading"><span className="eyebrow">Recall directory</span><h1>FDA medical-device recalls</h1><p>Filter public recall reports. Always open the official source and manufacturer instructions before acting.</p></div>
        <div className="filter-panel">
          <label>Keyword<input value={filters.q} onChange={(event) => update('q', event.target.value)} placeholder="Product, manufacturer, code, or recall number" /></label>
          <label>Device class<select value={filters.class} onChange={(event) => update('class', event.target.value)}><option value="">All classes</option>{DEVICE_CLASSES.map((item) => <option value={item.code} key={item.code}>{item.label}</option>)}</select></label>
          <label>Status<select value={filters.status} onChange={(event) => update('status', event.target.value)}><option value="">All statuses</option>{RECALL_STATUSES.map((item) => <option value={item.value} key={item.slug}>{item.label}</option>)}</select></label>
          <label>Posted year<select value={filters.year} onChange={(event) => update('year', event.target.value)}><option value="">All years</option>{YEARS.map((year) => <option value={year} key={year}>{year}</option>)}</select></label>
        </div>
        {(filters.productCode || filters.manufacturer) && <div className="active-filter"><strong>Active filter:</strong> {filters.productCode ? `Product code ${filters.productCode}` : filters.manufacturer}</div>}
        <DataNotice warning>Recall classifications describe the relative health-hazard level of a recall action. Device class and recall class are different concepts and may appear in separate FDA records.</DataNotice>
        {!data ? <Loading /> : (
          <>
            {data.preview && <DataNotice preview>Live openFDA data could not be loaded. The records below are fictional interface samples and this page is marked noindex.</DataNotice>}
            <div className="result-line"><strong>{Number.isFinite(Number(total)) ? Number(total).toLocaleString() : data.items.length} matching records</strong><span>Showing up to {data.items.length}</span></div>
            {data.items.length ? <div className="recall-grid">{data.items.map((recall, index) => <RecallCard recall={recall} key={`${recall.recallNumber}-${index}`} />)}</div> : <div className="empty-state"><p>No matching records were returned. Try a broader keyword or remove a filter.</p></div>}
          </>
        )}
        <AdSlot />
        <section className="content-section">
          <h2>How to read this directory</h2>
          <p>A recall can involve a software correction, updated labeling, inspection, replacement, removal, or another action. The existence of a record does not prove that every unit or every patient is affected.</p>
          <p>Use the recall number, product description, model or lot information, and the official instructions together. Manufacturer names can vary across records.</p>
          <div className="faq-card"><h2>Recall directory FAQ</h2><details><summary>Does “ongoing” mean I must stop using the device?</summary><p>Not necessarily. Follow the specific recall action and obtain medical guidance when device use affects care.</p></details><details><summary>Is FDA device class the same as recall class?</summary><p>No. Device class concerns the type of device and its regulatory controls. Recall class concerns the health-hazard level of a recall action.</p></details><details><summary>Why might multiple records share a recall number?</summary><p>A recall event can involve multiple products, models, or report records. The detail page groups matching device recall records.</p></details></div>
          <p>Browse related directories: <Link to="/manufacturers">manufacturers</Link>, <Link to="/product-codes">product codes</Link>, and <Link to="/specialties">medical specialties</Link>.</p>
        </section>
      </section>
    </>
  );
}
