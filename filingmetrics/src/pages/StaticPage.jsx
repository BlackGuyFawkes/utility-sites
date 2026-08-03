import { useParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import Seo from '../components/Seo';
import { STATIC_PAGES } from '../data/staticContent';

export default function StaticPage({ pageKey: propKey }) {
  const params = useParams();
  const pageKey = propKey || params.pageKey;
  const page = STATIC_PAGES[pageKey];
  if (!page) return null;
  const contactEmail = import.meta.env.VITE_CONTACT_EMAIL || 'contact@civicforge.ca';
  return (
    <section className="section container narrow">
      <Seo title={page.title} description={page.description} path={`/${pageKey}`} noindex={['contact', 'privacy', 'terms', 'cookies', 'disclaimer'].includes(pageKey)} />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: page.title, to: `/${pageKey}` }]} />
      <article className="prose-page"><span className="eyebrow">FilingMetrics</span><h1>{page.title}</h1><p className="lede">{page.description}</p>{page.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        {pageKey === 'contact' && <p><a className="button" href={`mailto:${contactEmail}?subject=FilingMetrics%20support%20request`}>Email {contactEmail}</a></p>}
        {pageKey === 'sources' && <ul><li><a href="https://www.sec.gov/search-filings/edgar-application-programming-interfaces" target="_blank" rel="noreferrer">SEC EDGAR API documentation</a></li><li><a href="https://www.sec.gov/search-filings/edgar-search-assistance/accessing-edgar-data" target="_blank" rel="noreferrer">SEC fair-access guidance</a></li></ul>}
      </article>
    </section>
  );
}
