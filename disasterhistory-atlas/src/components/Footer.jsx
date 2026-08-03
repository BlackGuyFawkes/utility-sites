import { Link } from 'react-router-dom';
import { LogoMark } from './Icons';
import { SITE } from '../config/site';

export default function Footer() { return <footer className="site-footer">
  <div className="container footer-grid">
    <div><div className="brand footer-brand"><LogoMark size={34}/><span><strong>DisasterHistory</strong><small>Atlas</small></span></div><p>Historical FEMA declaration and assistance data organized for research—not a prediction, emergency alert, insurance quote or substitute for official guidance.</p><p className="source-note">Source: <a href={SITE.sourceUrl} target="_blank" rel="noreferrer">{SITE.sourceName}</a>.</p></div>
    <div><h2>Explore</h2><Link to="/search">Search declarations</Link><Link to="/disasters">Recent disasters</Link><Link to="/states">States</Link><Link to="/counties">Counties</Link><Link to="/hazards">Hazards</Link><Link to="/years">Years</Link></div>
    <div><h2>About</h2><Link to="/about">About</Link><Link to="/methodology">Methodology</Link><Link to="/data-sources">Data sources</Link><Link to="/editorial-policy">Editorial policy</Link><Link to="/contact">Contact</Link></div>
    <div><h2>Policies</h2><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/cookie-policy">Cookie policy</Link><Link to="/disclaimer">Disclaimer</Link></div>
  </div>
  <div className="container footer-bottom"><span>© {new Date().getFullYear()} {SITE.name}</span><span>This product uses the Federal Emergency Management Agency’s OpenFEMA API but is not endorsed by FEMA.</span></div>
</footer>; }
