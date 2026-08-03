import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Seo from '../components/Seo';
import { Building2, ChevronRight } from '../components/icons';
import { loadCatalog } from '../lib/catalog';
import { manufacturerPath } from '../lib/format';

export default function ManufacturersPage() {
  const [catalog, setCatalog] = useState({ manufacturers: [] });
  const [filter, setFilter] = useState('');
  const navigate = useNavigate();
  useEffect(() => { loadCatalog().then(setCatalog); }, []);
  const items = useMemo(() => (catalog.manufacturers || []).filter((item) => item.name.toLowerCase().includes(filter.toLowerCase())).slice(0, 300), [catalog, filter]);
  function submit(event) {
    event.preventDefault();
    if (filter.trim()) navigate(manufacturerPath(filter.trim()));
  }
  return (
    <section className="container section">
      <Seo title="Medical-device recalls by manufacturer" description="Search FDA medical-device recall records by recalling firm and browse generated manufacturer profiles." path="/manufacturers" />
      <div className="page-heading"><span className="eyebrow">Manufacturer directory</span><h1>Medical-device recalls by recalling firm</h1><p>Manufacturer names are shown as they appear in FDA records and may include legal-name, punctuation, or spelling variations.</p></div>
      <form className="directory-search" onSubmit={submit}><label>Manufacturer name<input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Enter a recalling firm" /></label><button className="button" type="submit">Open profile</button></form>
      {items.length ? <div className="directory-list">{items.map((item) => <Link to={manufacturerPath(item.name)} key={item.name}><span className="directory-icon"><Building2 size={19} /></span><span><strong>{item.name}</strong><small>{item.count ? `${Number(item.count).toLocaleString()} catalog records` : 'Generated from openFDA catalog'}</small></span><ChevronRight size={18} /></Link>)}</div> : <div className="empty-state"><p>The starter catalog is empty. Enter a manufacturer name above to query live openFDA data, or run <code>npm run generate:catalog</code> before the production build.</p></div>}
      <section className="content-section"><h2>How manufacturer pages should be interpreted</h2><p>Recall counts are not a manufacturer safety or quality score. Larger companies, broader product portfolios, longer market histories, and different reporting structures can all affect the number of matching records.</p><p>Corporate names may not be consolidated perfectly. Compare the product description, address, product code, and official record rather than relying on the name alone.</p></section>
    </section>
  );
}
