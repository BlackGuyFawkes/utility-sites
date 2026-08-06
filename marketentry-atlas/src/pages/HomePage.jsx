import { ArrowRight, BriefcaseBusiness, Building2, ChartNoAxesCombined, Database, MapPinned, ShieldCheck } from '../components/icons';
import { Link } from 'react-router-dom';
import AdSlot from '../components/AdSlot';
import SearchBox from '../components/SearchBox';
import Seo from '../components/Seo';
import { INDUSTRIES } from '../data/industries';
import markets from '../data/markets.json';
import { industryPath, marketPath } from '../lib/format';
import { websiteSchema } from '../lib/seo';
import LatestUpdates from '../components/LatestUpdates';

export default function HomePage() {
  const featuredMarkets = markets.filter((market) => market.featured).slice(0, 8);
  const featuredIndustries = INDUSTRIES.slice(0, 8);
  return (
    <>
      <LatestUpdates />
      <Seo
        title="MarketEntry Atlas | Local business market data"
        description="Explore local customer demographics, establishments, employment, and payroll by U.S. county, city, and industry."
        path="/"
        schema={websiteSchema()}
      />
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">Official Census data, organized for decisions</span>
            <h1>Understand a local market before you enter it.</h1>
            <p className="hero-copy">Research customer demographics and county-level business activity without stitching together multiple Census tables.</p>
            <SearchBox large />
            <p className="microcopy">Search a city, county, state, or industry. Live data requires a free Census API key.</p>
          </div>
          <aside className="hero-panel" aria-label="Available market indicators">
            <div className="hero-stat"><MapPinned size={24} /><span><strong>Local demographics</strong>Population, income, age, education, and housing</span></div>
            <div className="hero-stat"><BriefcaseBusiness size={24} /><span><strong>Industry footprint</strong>Establishments, employment, and annual payroll</span></div>
            <div className="hero-stat"><ChartNoAxesCombined size={24} /><span><strong>Transparent ratios</strong>Simple indicators with formulas and limitations</span></div>
          </aside>
        </div>
      </section>

      <section className="container section">
        <div className="section-heading">
          <div><span className="eyebrow">Starter directory</span><h2>Explore major U.S. markets</h2></div>
          <Link to="/markets">View all markets <ArrowRight size={17} /></Link>
        </div>
        <div className="market-grid">
          {featuredMarkets.map((market) => (
            <Link className="market-card" to={marketPath(market)} key={`${market.type}-${market.stateFips}-${market.geoCode}`}>
              <span className="market-type">{market.type}</span>
              <h3>{market.name}</h3>
              <p>{market.stateName}</p>
              <span>Open profile <ArrowRight size={16} /></span>
            </Link>
          ))}
        </div>
      </section>

      <AdSlot />

      <section className="section section-muted">
        <div className="container">
          <div className="section-heading">
            <div><span className="eyebrow">Industry templates</span><h2>Research local competition and scale</h2></div>
            <Link to="/industries">View all industries <ArrowRight size={17} /></Link>
          </div>
          <div className="industry-grid">
            {featuredIndustries.map((industry) => (
              <Link className="industry-card" to={industryPath(industry)} key={industry.naics}>
                <span className="naics-badge">NAICS {industry.naics}</span>
                <h3>{industry.label}</h3>
                <p>{industry.description}</p>
                <span>{industry.category}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-heading"><div><span className="eyebrow">Built for useful programmatic pages</span><h2>More than a data dump</h2></div></div>
        <div className="feature-grid">
          <article><Database size={25} /><h3>Source-linked values</h3><p>Every live market page identifies the data vintage and links back to the underlying Census API query.</p></article>
          <article><ShieldCheck size={25} /><h3>No hidden opportunity score</h3><p>MarketEntry Atlas presents descriptive values and reproducible ratios instead of claiming to predict business success.</p></article>
          <article><Building2 size={25} /><h3>Clear geography rules</h3><p>Demographics support counties and places. Industry activity uses County Business Patterns and is limited to county pages.</p></article>
        </div>
      </section>

      <section className="section section-muted">
        <div className="container prose-callout">
          <div><span className="eyebrow">Important context</span><h2>Use these pages to screen, not to decide alone.</h2><p>High establishment counts can mean strong demand, heavy competition, or both. Pair the statistics with local licensing, pricing, customer interviews, real-estate costs, and professional advice.</p></div>
          <Link className="button" to="/methodology">Read the methodology</Link>
        </div>
      </section>
    </>
  );
}
