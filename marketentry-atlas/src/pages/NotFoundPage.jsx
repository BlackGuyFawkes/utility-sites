import { Link } from 'react-router-dom';
import Seo from '../components/Seo';

export default function NotFoundPage() {
  return (
    <div className="container section">
      <Seo title="Page not found" description="The requested MarketEntry Atlas page could not be found." path="/404" noindex />
      <div className="error-card not-found"><span className="eyebrow">404</span><h1>That market page does not exist.</h1><p>The catalog may have changed, or the URL may be incomplete.</p><div className="button-row"><Link className="button" to="/markets">Browse markets</Link><Link className="button button-secondary" to="/industries">Browse industries</Link></div></div>
    </div>
  );
}
