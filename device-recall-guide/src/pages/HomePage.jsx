import { Link } from 'react-router-dom';
import AdSlot from '../components/AdSlot';
import DataNotice from '../components/DataNotice';
import RecallCard from '../components/RecallCard';
import SearchBox from '../components/SearchBox';
import Seo from '../components/Seo';
import { ArrowRight, Database, FileText, HeartPulse, ShieldCheck, Tag } from '../components/icons';
import { DEVICE_CLASSES, PANELS } from '../data/panels';
import { PREVIEW_RECALLS } from '../data/seedRecalls';
import { websiteSchema } from '../lib/seo';

export default function HomePage() {
  return (
    <>
      <Seo
        title="DeviceRecall Guide | FDA medical-device recall search"
        description="Search FDA medical-device recall records by recall number, product, manufacturer, device class, specialty, and year."
        path="/"
        schema={websiteSchema()}
      />
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">Public FDA records, organized clearly</span>
            <h1>Find the official medical-device recall record faster.</h1>
            <p className="hero-copy">Search recall numbers, product descriptions, recalling firms, and FDA product codes—then follow the source link before taking action.</p>
            <SearchBox large />
            <p className="microcopy">Not medical advice. Verify affected models, lots, and instructions with FDA and the manufacturer.</p>
          </div>
          <aside className="hero-panel" aria-label="What the site provides">
            <div className="hero-stat"><FileText size={24} /><span><strong>Recall details</strong>Reason, action, dates, status, product description, and distribution</span></div>
            <div className="hero-stat"><Tag size={24} /><span><strong>Device context</strong>Product code, regulatory class, and medical-specialty panel</span></div>
            <div className="hero-stat"><ShieldCheck size={24} /><span><strong>Source-first design</strong>Clear limitations and links back to official FDA data</span></div>
          </aside>
        </div>
      </section>

      <section className="container section">
        <DataNotice warning>Do not stop using a prescribed or medically necessary device based only on this site. Contact a qualified healthcare professional and follow official recall instructions.</DataNotice>
        <div className="section-heading">
          <div><span className="eyebrow">Browse by regulatory context</span><h2>Explore FDA device classes</h2></div>
        </div>
        <div className="class-grid">
          {DEVICE_CLASSES.map((item) => (
            <Link className="class-card" to={`/class/${item.slug}`} key={item.slug}>
              <span>{item.label}</span><p>{item.description}</p><strong>Browse recalls <ArrowRight size={16} /></strong>
            </Link>
          ))}
        </div>
      </section>

      <AdSlot />

      <section className="section section-muted">
        <div className="container">
          <div className="section-heading">
            <div><span className="eyebrow">Medical specialties</span><h2>Browse recalls by FDA panel</h2></div>
            <Link to="/specialties">View all specialties <ArrowRight size={17} /></Link>
          </div>
          <div className="specialty-grid">
            {PANELS.slice(0, 8).map((panel) => (
              <Link className="specialty-card" to={`/specialty/${panel.slug}`} key={panel.code}>
                <span className="panel-code">{panel.code}</span><h3>{panel.name}</h3><p>{panel.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-heading">
          <div><span className="eyebrow">Interface preview</span><h2>How recall records are presented</h2></div>
          <Link to="/recalls">Open recall directory <ArrowRight size={17} /></Link>
        </div>
        <DataNotice preview>These six cards are fictional examples used only to demonstrate the interface before the live openFDA endpoint is available. They are not real recalls and are never included in the sitemap.</DataNotice>
        <div className="recall-grid">{PREVIEW_RECALLS.slice(0, 3).map((recall) => <RecallCard recall={recall} key={recall.recallNumber} />)}</div>
      </section>

      <section className="section section-muted">
        <div className="container feature-grid">
          <article><Database size={26} /><h3>Three official datasets</h3><p>Recall, enforcement, and classification records are combined without hiding which source supplied each field.</p></article>
          <article><HeartPulse size={26} /><h3>Medical-safety guardrails</h3><p>Every recall page explains that a record may involve correction rather than removal and may not affect every unit.</p></article>
          <article><ShieldCheck size={26} /><h3>No manufacturer safety score</h3><p>Raw recall totals are not converted into unsupported quality or risk ratings.</p></article>
        </div>
      </section>
    </>
  );
}
