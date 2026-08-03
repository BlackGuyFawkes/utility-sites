import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
export default function NotFoundPage() {
  return <section className="section container"><Seo title="Page not found" description="The requested FilingMetrics page was not found." path={location.pathname} noindex /><div className="error-card"><span className="eyebrow">404</span><h1>Page not found</h1><p>The address may be incorrect or the company route may not exist.</p><Link className="button" to="/">Return home</Link></div></section>;
}
