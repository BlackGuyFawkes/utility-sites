import { ArrowRight, MapPinned } from '../components/icons';
import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import Seo from '../components/Seo';
import { findIndustry, INDUSTRIES } from '../data/industries';
import markets from '../data/markets.json';
import { industryPath, marketIndustryPath } from '../lib/format';
import { breadcrumbsSchema } from '../lib/seo';
import NotFoundPage from './NotFoundPage';

export default function IndustryPage() {
  const { naics } = useParams();
  const industry = findIndustry(naics);
  if (!industry) return <NotFoundPage />;
  const counties = markets.filter((market) => market.type === 'county');
  const related = INDUSTRIES.filter((item) => item.category === industry.category && item.naics !== industry.naics).slice(0, 5);
  const crumbs = [{ to: '/', label: 'Home' }, { to: '/industries', label: 'Industries' }, { to: industryPath(industry), label: industry.label }];
  return (
    <div className="container section">
      <Seo title={`${industry.label} local market data`} description={`Compare county-level establishments, employment, payroll, and customer demographics for ${industry.label.toLowerCase()} businesses.`} path={industryPath(industry)} schema={breadcrumbsSchema(crumbs)} />
      <Breadcrumbs items={crumbs} />
      <header className="page-heading"><span className="naics-badge">NAICS {industry.naics}</span><h1>{industry.label} local market data</h1><p>{industry.description} Open a county to combine business activity with local demographic context.</p></header>
      <section className="content-section"><h2>What each market page measures</h2><p>County Business Patterns supplies the number of establishments, employment, and annual payroll for this NAICS code. American Community Survey profiles add population, household income, education, labor-force, and housing context.</p><p>These are descriptive indicators. They do not measure prices, profit margins, customer satisfaction, licensing complexity, or the number of nonemployer businesses.</p></section>
      <section className="section-sub">
        <div className="section-heading compact"><h2>Starter county markets</h2><span>{counties.length} profiles</span></div>
        <div className="directory-list">
          {counties.map((market) => (
            <Link to={marketIndustryPath(market, industry)} key={`${market.stateFips}-${market.geoCode}`}>
              <span className="directory-icon"><MapPinned size={19} /></span>
              <span><strong>{industry.label} in {market.name}, {market.stateAbbr}</strong><small>Establishments, employment, payroll, and demographic ratios</small></span>
              <ArrowRight size={18} />
            </Link>
          ))}
        </div>
      </section>
      {related.length > 0 && <section className="content-section"><h2>Related industries</h2><div className="pill-links">{related.map((item) => <Link to={industryPath(item)} key={item.naics}>{item.label}</Link>)}</div></section>}
      <section className="faq-card section-sub"><h2>Frequently asked questions</h2><details><summary>Does establishment count equal the number of competitors?</summary><p>No. An establishment is a physical business location, not necessarily a distinct company. One company may operate multiple establishments.</p></details><details><summary>Are self-employed businesses included?</summary><p>County Business Patterns covers establishments with paid employees. Many sole proprietors and nonemployer businesses are outside this dataset.</p></details><details><summary>Can I treat a low count as an opportunity?</summary><p>No. A low count can reflect weak demand, rural geography, suppression, classification differences, or a possible opening. More local research is required.</p></details></section>
    </div>
  );
}
