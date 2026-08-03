import { Link } from 'react-router-dom';
import Seo from '../components/Seo';

export default function NotFoundPage() {
  return <section className="container section"><Seo title="Page not found" description="The requested DeviceRecall Guide page could not be found." path="/404" noindex /><div className="error-card not-found"><span className="eyebrow">404</span><h1>Page not found</h1><p>The record may have moved, the identifier may be incomplete, or the directory page has not been generated yet.</p><div className="button-row"><Link className="button" to="/recalls">Search recalls</Link><Link className="button button-secondary" to="/">Return home</Link></div></div></section>;
}
