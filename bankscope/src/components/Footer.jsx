import { Link } from 'react-router-dom';
import { LogoMark } from './Icons';
import { SITE } from '../config/site';

export default function Footer() { return <footer className="site-footer">
  <div className="container footer-grid">
    <div><div className="brand footer-brand"><LogoMark size={34}/><span><strong>Bank</strong><small>Scope</small></span></div><p>Public FDIC bank data organized for research and comparison—not a bank rating, financial recommendation or substitute for official records.</p><p className="source-note">Source: <a href={SITE.sourceUrl} target="_blank" rel="noreferrer">{SITE.sourceName}</a>.</p></div>
    <div><h2>Explore</h2><Link to="/search">Search banks</Link><Link to="/banks">Bank directory</Link><Link to="/states">Banks by state</Link><Link to="/cities">Branch locations</Link><Link to="/failures">Failure archive</Link></div>
    <div><h2>About</h2><Link to="/about">About</Link><Link to="/methodology">Methodology</Link><Link to="/data-sources">Data sources</Link><Link to="/editorial-policy">Editorial policy</Link><Link to="/contact">Contact</Link></div>
    <div><h2>Policies</h2><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/cookie-policy">Cookie policy</Link><Link to="/disclaimer">Disclaimer</Link></div>
  </div>
  <div className="container footer-bottom"><span>© {new Date().getFullYear()} {SITE.name}</span><span>Independent site. Not endorsed by the FDIC or any listed institution.</span></div>
</footer>; }
