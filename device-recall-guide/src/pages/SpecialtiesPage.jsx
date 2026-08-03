import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import { PANELS } from '../data/panels';

export default function SpecialtiesPage() {
  return (
    <section className="container section">
      <Seo title="Medical-device recalls by FDA specialty" description="Browse FDA medical-device recall research pages by medical-specialty panel." path="/specialties" />
      <div className="page-heading"><span className="eyebrow">FDA specialty panels</span><h1>Medical-device recalls by specialty</h1><p>FDA groups generic device types into medical-specialty panels. Use these pages as a broad discovery layer, then verify the product code and specific recall record.</p></div>
      <div className="specialty-grid specialty-grid-full">{PANELS.map((panel) => <Link className="specialty-card" to={`/specialty/${panel.slug}`} key={panel.code}><span className="panel-code">{panel.code}</span><h2>{panel.name}</h2><p>{panel.description}</p></Link>)}</div>
      <section className="content-section"><h2>Specialty pages are discovery pages</h2><p>Some recall records may lack harmonized specialty information. A specialty page is therefore not guaranteed to be a complete list of every recall relevant to a clinical field.</p></section>
    </section>
  );
}
