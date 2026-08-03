import Breadcrumbs from '../components/Breadcrumbs';
import Seo from '../components/Seo';
import { STATIC_PAGES } from '../data/staticContent';
import { breadcrumbsSchema } from '../lib/seo';
import NotFoundPage from './NotFoundPage';

export default function StaticPage({ pageKey }) {
  const page = STATIC_PAGES[pageKey];
  if (!page) return <NotFoundPage />;
  const crumbs = [{ to: '/', label: 'Home' }, { to: `/${pageKey}`, label: page.title }];
  return (
    <div className="narrow section prose-page">
      <Seo title={page.title} description={page.description} path={`/${pageKey}`} noindex={['privacy', 'terms', 'cookies', 'contact', 'disclaimer'].includes(pageKey)} schema={breadcrumbsSchema(crumbs)} />
      <Breadcrumbs items={crumbs} />
      <h1>{page.title}</h1>
      <p className="lede">{page.description}</p>
      {page.body.map((paragraph, index) => <p key={`${pageKey}-${index}`}>{paragraph}</p>)}
      {pageKey === 'contact' && <div className="contact-card"><h2>Deployment contact</h2><p>Replace the example support address below before launch.</p><a href="mailto:support@your-domain.example">support@your-domain.example</a></div>}
      {pageKey === 'sources' && <div className="source-box"><h2>Official documentation</h2><ul><li><a href="https://www.census.gov/data/developers/data-sets/acs-5year.html" target="_blank" rel="noreferrer">American Community Survey five-year API</a></li><li><a href="https://www.census.gov/data/developers/data-sets/cbp-zbp/cbp-api.html" target="_blank" rel="noreferrer">County Business Patterns API</a></li><li><a href="https://www.census.gov/data/developers/about/terms-of-service.html" target="_blank" rel="noreferrer">Census Data API terms</a></li></ul></div>}
    </div>
  );
}
