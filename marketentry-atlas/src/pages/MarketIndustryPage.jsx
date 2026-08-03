import { BadgeDollarSign, BriefcaseBusiness, Building2, Users } from '../components/icons';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AdSlot from '../components/AdSlot';
import Breadcrumbs from '../components/Breadcrumbs';
import DataNotice from '../components/DataNotice';
import Loading from '../components/Loading';
import MetricCard from '../components/MetricCard';
import Seo from '../components/Seo';
import { findIndustry } from '../data/industries';
import markets from '../data/markets.json';
import { fetchIndustry, fetchProfile } from '../lib/api';
import { formatCurrency, formatNumber, formatPercent, industryPath, marketIndustryPath, marketPath, safeDivide } from '../lib/format';
import { breadcrumbsSchema, datasetSchema } from '../lib/seo';
import NotFoundPage from './NotFoundPage';

export default function MarketIndustryPage() {
  const { type, stateFips, geoCode, slug, naics } = useParams();
  const market = markets.find((item) => item.type === type && item.stateFips === stateFips && item.geoCode === geoCode && item.slug === slug);
  const industry = findIndustry(naics);
  const [profile, setProfile] = useState(null);
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!market || !industry) return undefined;
    const controller = new AbortController();
    setLoading(true);
    Promise.all([fetchProfile(market, controller.signal), fetchIndustry(market, industry, controller.signal)])
      .then(([nextProfile, nextActivity]) => { setProfile(nextProfile); setActivity(nextActivity); })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [market?.type, market?.stateFips, market?.geoCode, industry?.naics]);

  if (!market || !industry) return <NotFoundPage />;
  const path = marketIndustryPath(market, industry);
  const crumbs = [{ to: '/', label: 'Home' }, { to: '/industries', label: 'Industries' }, { to: industryPath(industry), label: industry.label }, { to: marketPath(market), label: market.name }, { to: path, label: `${industry.label} market` }];
  const preview = Boolean(profile?.preview || activity?.preview || market.type !== 'county');
  const population = profile?.metrics?.population;
  const establishmentsPer10k = safeDivide(activity?.establishments, population, 10000);
  const employeesPerEstablishment = safeDivide(activity?.employees, activity?.establishments);
  const payrollPerEmployee = safeDivide(activity?.annualPayroll, activity?.employees);
  const stateShare = safeDivide(activity?.establishments, activity?.state?.establishments, 100);
  const description = `${industry.label} in ${market.name}, ${market.stateAbbr}: establishments, employment, payroll, and local demographic indicators.`;
  const schema = profile && activity ? [breadcrumbsSchema(crumbs), datasetSchema({ name: `${industry.label} in ${market.name}, ${market.stateAbbr}`, description, path, temporalCoverage: `${activity.year}`, spatialCoverage: `${market.name}, ${market.stateName}` })] : breadcrumbsSchema(crumbs);

  return (
    <div className="container section">
      <Seo title={`${industry.label} in ${market.name}, ${market.stateAbbr}`} description={description} path={path} noindex={preview} schema={schema} />
      <Breadcrumbs items={crumbs} />
      <header className="page-heading"><span className="naics-badge">NAICS {industry.naics}</span><h1>{industry.label} in {market.name}, {market.stateAbbr}</h1><p>County-level industry activity combined with local customer and workforce context.</p></header>
      {loading && <Loading label="Loading industry and demographic data" />}
      {!loading && profile && activity && (
        <>
          <DataNotice preview={preview} message={preview ? undefined : `${activity.year} County Business Patterns values are paired with ${profile.year} ACS five-year estimates. Different vintages should not be treated as one synchronized survey.`} />
          {market.type !== 'county' && <div className="notice notice-warning"><Building2 size={20} /><div><strong>Unsupported industry geography</strong><p>Live County Business Patterns industry statistics are not available for incorporated-place pages. Open a county profile instead.</p></div></div>}
          <div className="metric-grid">
            <MetricCard icon={Building2} label="Establishments" value={formatNumber(activity.establishments)} detail={establishmentsPer10k === null ? 'Density unavailable' : `${establishmentsPer10k.toFixed(2)} per 10,000 residents`} />
            <MetricCard icon={Users} label="Employees" value={formatNumber(activity.employees)} detail={employeesPerEstablishment === null ? 'Average unavailable' : `${employeesPerEstablishment.toFixed(1)} per establishment`} />
            <MetricCard icon={BadgeDollarSign} label="Annual payroll" value={formatCurrency(activity.annualPayroll, true)} detail={payrollPerEmployee === null ? 'Per-employee value unavailable' : `${formatCurrency(payrollPerEmployee)} per employee`} />
            <MetricCard icon={BriefcaseBusiness} label="Share of state establishments" value={formatPercent(stateShare, 2)} detail="County establishments divided by the state total for the same NAICS code" />
          </div>

          <section className="two-column section-sub">
            <div>
              <h2>Market interpretation</h2>
              <p>The reported {formatNumber(activity.establishments)} establishments indicate the measured employer-business footprint for {industry.label.toLowerCase()} in {market.name}. The ratio of {establishmentsPer10k === null ? 'an unavailable number of' : establishmentsPer10k.toFixed(2)} establishments per 10,000 residents normalizes that count for population size.</p>
              <p>This ratio is not a competition or demand score. It does not account for customer travel patterns, nonemployer businesses, online providers, prices, capacity, business quality, or market boundaries beyond the county.</p>
              <div className="table-wrap">
                <table>
                  <caption>Local and state {activity.year} County Business Patterns values</caption>
                  <thead><tr><th>Measure</th><th>{market.name}</th><th>{market.stateName}</th></tr></thead>
                  <tbody>
                    <tr><td>Establishments</td><td>{formatNumber(activity.establishments)}</td><td>{formatNumber(activity.state?.establishments)}</td></tr>
                    <tr><td>Employees</td><td>{formatNumber(activity.employees)}</td><td>{formatNumber(activity.state?.employees)}</td></tr>
                    <tr><td>Annual payroll</td><td>{formatCurrency(activity.annualPayroll, true)}</td><td>{formatCurrency(activity.state?.annualPayroll, true)}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
            <aside className="summary-card">
              <h2>Demographic context</h2>
              <dl><div><dt>Population</dt><dd>{formatNumber(profile.metrics.population)}</dd></div><div><dt>Median household income</dt><dd>{formatCurrency(profile.metrics.medianHouseholdIncome)}</dd></div><div><dt>Bachelor's degree or higher</dt><dd>{formatPercent(profile.metrics.bachelorsOrHigher)}</dd></div><div><dt>Labor-force participation</dt><dd>{formatPercent(profile.metrics.laborForceParticipation)}</dd></div></dl>
              <p><Link to={marketPath(market)}>Open the full {market.name} profile</Link></p>
            </aside>
          </section>

          <section className="content-section"><h2>Calculation notes</h2><ul><li><strong>Establishments per 10,000 residents:</strong> establishments ÷ ACS population × 10,000.</li><li><strong>Employees per establishment:</strong> reported employees ÷ reported establishments.</li><li><strong>Payroll per employee:</strong> annual payroll ÷ employees. CBP payroll is published in thousands of dollars and converted to dollars.</li><li><strong>State establishment share:</strong> county establishments ÷ state establishments × 100.</li></ul></section>
          {!activity.preview && <section className="source-box"><h2>Official sources</h2><p><a href={activity.sourceUrl} target="_blank" rel="noreferrer">County Business Patterns county query</a></p>{activity.state?.sourceUrl && <p><a href={activity.state.sourceUrl} target="_blank" rel="noreferrer">County Business Patterns state query</a></p>}{profile.sourceUrl && <p><a href={profile.sourceUrl} target="_blank" rel="noreferrer">American Community Survey profile query</a></p>}</section>}
          <AdSlot />
          <section className="faq-card section-sub"><h2>Frequently asked questions</h2><details><summary>Does payroll represent business revenue?</summary><p>No. Annual payroll is employee compensation reported by the dataset, not sales or profit.</p></details><details><summary>Why can employment be missing while establishments are shown?</summary><p>Disclosure protection or publication flags can suppress selected employment and payroll values.</p></details><details><summary>What should I research next?</summary><p>Check local licensing, zoning, commercial rents, customer needs, competitor capacity, pricing, and nonemployer business counts.</p></details></section>
        </>
      )}
    </div>
  );
}
