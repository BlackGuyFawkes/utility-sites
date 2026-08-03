import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <strong>FilingMetrics</strong>
          <p>Official SEC filing data organized for factual research. Not investment advice.</p>
        </div>
        <div>
          <h2>Research</h2>
          <Link to="/companies">Company directory</Link>
          <Link to="/metrics/revenue">Financial metrics</Link>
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
        <span>© {new Date().getFullYear()} FilingMetrics</span>
        <span>Independent site. Not affiliated with or endorsed by the SEC.</span>
      </div>
    </footer>
  );
}
