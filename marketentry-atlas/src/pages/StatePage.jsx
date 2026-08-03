import { ArrowRight, MapPin } from '../components/icons';
import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import Seo from '../components/Seo';
import { INDUSTRIES } from '../data/industries';
import markets from '../data/markets.json';
import states from '../data/states.json';
import { industryPath, marketPath } from '../lib/format';
import { breadcrumbsSchema } from '../lib/seo';
import NotFoundPage from './NotFoundPage';

export default function StatePage() {
  const { stateSlug } = useParams();
  const state = states.find((item) => item.slug === stateSlug);
  if (!state) return <NotFoundPage />;
  const stateMarkets = markets.filter((market) => market.stateFips === state.fips);
  const crumbs = [{ to: '/', label: 'Home' }, { to: '/markets', label: 'Markets' }, { to: `/state/${state.slug}`, label: state.name }];
  return (
    <div className="container section">
      <Seo title={`${state.name} local market data`} description={`Browse starter city and county demographic and industry profiles in ${state.name}.`} path={`/state/${state.slug}`} schema={breadcrumbsSchema(crumbs)} />
      <Breadcrumbs items={crumbs} />
      <header className="page-heading"><span className="eyebrow">State directory</span><h1>{state.name} local markets</h1><p>Open a county for demographics and employer-business activity, or a city for place-level customer and workforce indicators.</p></header>
      {stateMarkets.length ? <div className="directory-list">{stateMarkets.map((market) => <Link to={marketPath(market)} key={`${market.type}-${market.geoCode}`}><span className="directory-icon"><MapPin size={19} /></span><span><strong>{market.name}</strong><small>{market.type}</small></span><ArrowRight size={18} /></Link>)}</div> : <div className="empty-state">This starter catalog does not yet include a market in {state.name}. Run the catalog generator to add more geographies.</div>}
      <section className="section-sub"><div className="section-heading compact"><h2>Industries to research</h2><Link to="/industries">All industries <ArrowRight size={16} /></Link></div><div className="pill-links">{INDUSTRIES.slice(0, 12).map((industry) => <Link to={industryPath(industry)} key={industry.naics}>{industry.label}</Link>)}</div></section>
      <section className="content-section"><h2>About the state page</h2><p>This page is a navigation hub. It does not combine city and county values because those geographies overlap and should not be added together.</p></section>
    </div>
  );
}
