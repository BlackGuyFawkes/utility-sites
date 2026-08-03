import { Link } from 'react-router-dom';
import { PAGES, SITE } from '../lib/siteConfig.js';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h4>StatementIQ</h4>
            <p className="muted" style={{ maxWidth: 320 }}>
              A privacy-first way to read your bank statements and paystubs. Everything runs in your
              browser — your financial documents never touch a server.
            </p>
          </div>
          <div>
            <h4>Tools</h4>
            <Link to={PAGES.bankStatement.path}>Bank Statement Analyzer</Link>
            <Link to={PAGES.paystub.path}>Paystub Analyzer</Link>
            <Link to={PAGES.about.path}>About</Link>
            <Link to={PAGES.contact.path}>Contact</Link>
          </div>
          <div>
            <h4>Legal</h4>
            <Link to={PAGES.privacy.path}>Privacy Policy</Link>
            <Link to={PAGES.terms.path}>Terms of Service</Link>
            <Link to={PAGES.cookies.path}>Cookie Policy</Link>
            <Link to={PAGES.disclaimer.path}>Disclaimer</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {year} {SITE.name}. All rights reserved.
          </span>
          <span>Informational only — not financial or tax advice.</span>
        </div>
      </div>
    </footer>
  );
}
