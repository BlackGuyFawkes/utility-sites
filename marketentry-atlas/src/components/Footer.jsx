import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <strong>MarketEntry Atlas</strong>
          <p>Official U.S. Census data organized for local market research. Statistics are descriptive, not business advice.</p>
          <p className="census-attribution">This product uses the Census Bureau Data API but is not endorsed or certified by the Census Bureau.</p>
        </div>
        <div>
          <h2>Research</h2>
          <Link to="/markets">Market directory</Link>
          <Link to="/industries">Industry directory</Link>
          <Link to="/compare">Compare markets</Link>
          <Link to="/methodology">Methodology</Link>
          <Link to="/sources">Data sources</Link>
        </div>
        <div>
          <h2>Policies</h2>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/editorial">Editorial policy</Link>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/cookies">Cookies</Link>
          <Link to="/disclaimer">Disclaimer</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} MarketEntry Atlas</span>
        <span>Independent site. Source data: U.S. Census Bureau.</span>
      </div>
    </footer>
  );
}
