import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
export default function NotFoundPage(){return <main className="container content-section"><Seo title="Page not found" description="The requested page could not be found." path={window.location.pathname} noindex/><div className="not-found"><span>404</span><h1>That page is not in the atlas.</h1><p>The URL may be incorrect, or the page may have moved.</p><div className="button-row"><Link className="button" to="/">Go home</Link><Link className="button secondary" to="/search">Search colleges</Link></div></div></main>}
