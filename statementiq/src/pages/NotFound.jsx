import { Link } from 'react-router-dom';
import { PAGES } from '../lib/siteConfig.js';
import { useSeo } from '../lib/useSeo.js';

export default function NotFound() {
  useSeo({
    path: '/404',
    title: 'Page Not Found — StatementIQ',
    description: 'The page you’re looking for doesn’t exist.',
  });
  return (
    <div className="container page prose" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
      <span className="eyebrow">Error 404</span>
      <h1>We couldn’t find that page</h1>
      <p className="muted">
        The link may be broken or the page may have moved. Let’s get you back on track.
      </p>
      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.5rem' }}>
        <Link className="btn" to="/">Back to home</Link>
        <Link className="btn btn-ghost" to={PAGES.bankStatement.path}>Bank Statement Analyzer</Link>
        <Link className="btn btn-ghost" to={PAGES.paystub.path}>Paystub Analyzer</Link>
      </div>
    </div>
  );
}
