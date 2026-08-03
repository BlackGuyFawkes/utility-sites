import { Link } from 'react-router-dom';
export default function Footer() { return <footer className="site-footer">
  <div className="container footer-grid">
    <div><div className="brand footer-brand"><span className="brand-mark">RR</span><span>RecallRadar Home</span></div><p>An independent directory that organizes public U.S. Consumer Product Safety Commission recall records.</p><p className="source-footnote">Always verify the exact product, model, lot, date range, and remedy on the official CPSC notice.</p></div>
    <div><h2>Explore</h2><Link to="/recalls">Recall directory</Link><Link to="/categories">Product categories</Link><Link to="/brands">Brands</Link><Link to="/hazards">Hazards</Link><Link to="/remedies">Remedies</Link><Link to="/sources">Data sources</Link></div>
    <div><h2>Site</h2><Link to="/about">About</Link><Link to="/editorial">Editorial policy</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/cookies">Cookies</Link><Link to="/disclaimer">Disclaimer</Link><Link to="/contact">Contact</Link></div>
  </div>
  <div className="container footer-bottom"><span>© {new Date().getFullYear()} RecallRadar Home</span><span>Source: U.S. Consumer Product Safety Commission</span></div>
</footer>; }
