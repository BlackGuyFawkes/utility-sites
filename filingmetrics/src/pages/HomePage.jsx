import { ArrowRight, Building2, FileText, LineChart, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import SearchBox from '../components/SearchBox';
import Seo from '../components/Seo';
import { websiteSchema } from '../lib/seo';
import companies from '../data/companies.json';
import LatestUpdates from '../components/LatestUpdates';

export default function HomePage() {
  return (
    <>
      <LatestUpdates />
      <Seo
        title="FilingMetrics — SEC filing and company financial research"
        description="Research public-company revenue, cash flow, balance sheets, and SEC filing histories using official EDGAR data."
        path="/"
        schema={websiteSchema()}
      />
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">Official SEC EDGAR data</span>
            <h1>Company financial facts without the spreadsheet hunt.</h1>
            <p className="hero-copy">Explore annual revenue, cash flow, assets, filings, and standardized XBRL facts. Every result links back to the underlying SEC record.</p>
            <SearchBox large />
            <p className="microcopy">Search by company name, ticker, or 10-digit CIK. No account required.</p>
          </div>
          <div className="hero-panel" aria-label="FilingMetrics feature summary">
            <div className="hero-stat"><FileText /><span><strong>Original filings</strong>Direct EDGAR document links</span></div>
            <div className="hero-stat"><LineChart /><span><strong>Annual trends</strong>Normalized XBRL time series</span></div>
            <div className="hero-stat"><ShieldCheck /><span><strong>Neutral research</strong>No ratings or price targets</span></div>
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="section-heading">
          <div><span className="eyebrow">Popular research</span><h2>Start with widely followed filers</h2></div>
          <Link to="/companies">View directory <ArrowRight size={16} /></Link>
        </div>
        <div className="company-grid">
          {companies.slice(0, 8).map((company) => (
            <Link className="company-card" key={company.cik} to={`/company/${company.cik}/${company.slug}`}>
              <span className="ticker-badge">{company.ticker}</span>
              <h3>{company.name}</h3>
              <p>{company.exchange} · CIK {company.cik}</p>
              <span>Open company profile <ArrowRight size={15} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section section-muted">
        <div className="container feature-grid">
          <article><Building2 /><h2>Company profiles</h2><p>Identity, filing history, fiscal periods, exchanges, and standardized facts in one place.</p></article>
          <article><LineChart /><h2>Metric histories</h2><p>Annual observations are deduplicated and labeled with filing dates and source forms.</p></article>
          <article><FileText /><h2>Filing archives</h2><p>Filter recent 10-K, 10-Q, 8-K, and other records and open the official SEC filing.</p></article>
        </div>
      </section>

      <section className="section container prose-callout">
        <div>
          <span className="eyebrow">Built for verification</span>
          <h2>Useful context, not investment advice</h2>
          <p>Companies can restate prior periods, use different fiscal calendars, and select different XBRL tags for similar concepts. FilingMetrics explains these limitations and never fills missing values with estimates.</p>
        </div>
        <Link className="button button-secondary" to="/methodology">Read the methodology</Link>
      </section>
    </>
  );
}
