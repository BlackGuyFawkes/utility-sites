import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <div className="brand footer-brand"><span className="brand-mark">DR</span><span>DeviceRecall Guide</span></div>
          <p>An independent reference that organizes public FDA medical-device recall records. Not affiliated with or endorsed by the FDA.</p>
          <p className="source-footnote">Do not rely on this site or openFDA alone to make decisions regarding medical care.</p>
        </div>
        <div>
          <h2>Explore</h2>
          <Link to="/recalls">Recall directory</Link>
          <Link to="/manufacturers">Manufacturers</Link>
          <Link to="/product-codes">Product codes</Link>
          <Link to="/specialties">Medical specialties</Link>
          <Link to="/sources">Data sources</Link>
        </div>
        <div>
          <h2>Site</h2>
          <Link to="/about">About</Link>
          <Link to="/editorial">Editorial policy</Link>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/cookies">Cookies</Link>
          <Link to="/disclaimer">Disclaimer</Link>
          <Link to="/contact">Contact</Link>
        </div>
      </div>
      <div className="container footer-bottom"><span>© {new Date().getFullYear()} DeviceRecall Guide</span><span>Source: U.S. Food and Drug Administration openFDA</span></div>
    </footer>
  );
}
