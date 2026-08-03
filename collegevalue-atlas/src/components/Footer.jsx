import { Link } from 'react-router-dom';
import { SITE } from '../config/site';
import { LogoMark } from './Icons';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <div className="brand footer-brand"><LogoMark size={34}/><span><strong>CollegeValue</strong><small>Atlas</small></span></div>
          <p>Clear college cost and outcome comparisons built from public education data.</p>
          <p className="source-note">Data source: <a href={SITE.sourceUrl} target="_blank" rel="noreferrer">{SITE.sourceName}</a>.</p>
        </div>
        <div>
          <h2>Explore</h2>
          <Link to="/search">Search colleges</Link>
          <Link to="/states">Browse states</Link>
          <Link to="/majors">Browse majors</Link>
          <Link to="/compare">Compare colleges</Link>
        </div>
        <div>
          <h2>About</h2>
          <Link to="/about">About</Link>
          <Link to="/methodology">Methodology</Link>
          <Link to="/data-sources">Data sources</Link>
          <Link to="/contact">Contact</Link>
        </div>
        <div>
          <h2>Policies</h2>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/cookie-policy">Cookie policy</Link>
          <Link to="/disclaimer">Disclaimer</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {SITE.name}</span>
        <span>Independent site. Not endorsed by the U.S. Department of Education.</span>
      </div>
    </footer>
  );
}
