import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Seo from '../components/Seo';
import { ChevronRight, Tag } from '../components/icons';
import { loadCatalog } from '../lib/catalog';
import { productCodePath } from '../lib/format';

export default function ProductCodesPage() {
  const [catalog, setCatalog] = useState({ productCodes: [] });
  const [filter, setFilter] = useState('');
  const navigate = useNavigate();
  useEffect(() => { loadCatalog().then(setCatalog); }, []);
  const items = useMemo(() => (catalog.productCodes || []).filter((item) => `${item.productCode} ${item.deviceName || ''}`.toLowerCase().includes(filter.toLowerCase())).slice(0, 400), [catalog, filter]);
  function submit(event) {
    event.preventDefault();
    const code = filter.trim().toUpperCase();
    if (/^[A-Z0-9]{2,5}$/.test(code)) navigate(productCodePath(code));
  }
  return (
    <section className="container section">
      <Seo title="FDA medical-device product codes" description="Browse FDA device product-code pages with classification context and matching recall records." path="/product-codes" />
      <div className="page-heading"><span className="eyebrow">Product-code directory</span><h1>FDA medical-device product codes</h1><p>Product codes identify generic device categories. A code can connect classification context with matching recall records.</p></div>
      <form className="directory-search" onSubmit={submit}><label>Product code or device name<input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Example: enter a 3-letter product code" /></label><button className="button" type="submit">Open code</button></form>
      {items.length ? <div className="directory-list">{items.map((item) => <Link to={productCodePath(item.productCode, item.deviceName)} key={item.productCode}><span className="directory-icon"><Tag size={19} /></span><span><strong>{item.productCode} — {item.deviceName || 'Device category'}</strong><small>{[item.medicalSpecialty, item.deviceClass ? `Class ${item.deviceClass}` : ''].filter(Boolean).join(' • ')}</small></span><ChevronRight size={18} /></Link>)}</div> : <div className="empty-state"><p>The starter catalog contains no imported product codes. Enter a known code above for a live query, or run <code>npm run generate:catalog</code>.</p></div>}
      <section className="content-section"><h2>What a product code means</h2><p>FDA assigns product codes to generic device categories. The code can be useful for finding classification details and related records, but it does not by itself identify a specific model, lot, or manufacturer.</p><p>Always match the product description and affected codes in the recall record.</p></section>
    </section>
  );
}
