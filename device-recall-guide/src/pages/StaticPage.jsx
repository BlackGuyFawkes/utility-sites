import Seo from '../components/Seo';
import { STATIC_CONTENT } from '../data/staticContent';

export default function StaticPage({ pageKey }) {
  const page = STATIC_CONTENT[pageKey];
  if (!page) return null;
  return (
    <article className="narrow section prose-page">
      <Seo title={page.title} description={page.description} path={`/${pageKey}`} noindex={['privacy', 'terms', 'cookies', 'contact'].includes(pageKey)} />
      <span className="eyebrow">DeviceRecall Guide</span><h1>{page.title}</h1><p className="lead">{page.description}</p>
      {page.body?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      {page.sections?.map((section) => <section key={section.heading}><h2>{section.heading}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)}
      {pageKey === 'sources' && <ul><li><a href="https://open.fda.gov/apis/device/recall/" target="_blank" rel="noreferrer">openFDA Device Recall API</a></li><li><a href="https://open.fda.gov/apis/device/enforcement/" target="_blank" rel="noreferrer">openFDA Device Enforcement API</a></li><li><a href="https://open.fda.gov/apis/device/classification/" target="_blank" rel="noreferrer">openFDA Device Classification API</a></li><li><a href="https://www.fda.gov/medical-devices/medical-device-safety/medical-device-recalls-and-early-alerts" target="_blank" rel="noreferrer">FDA Medical Device Recalls and Early Alerts</a></li></ul>}
      {pageKey === 'contact' && <div className="contact-card"><h2>Launch checklist</h2><p>Replace this box with a working contact form or monitored business email. Add spam protection, a privacy notice, and an expected response time.</p><p><strong>Do not collect:</strong> medical records, patient identifiers, device serial numbers, or emergency reports through a general website form.</p></div>}
    </article>
  );
}
