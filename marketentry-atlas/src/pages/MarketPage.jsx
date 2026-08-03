import { ArrowRight, BadgeDollarSign, BriefcaseBusiness, GraduationCap, House, MapPinned, Users } from '../components/icons';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AdSlot from '../components/AdSlot';
import BarChart from '../components/BarChart';
import Breadcrumbs from '../components/Breadcrumbs';
import DataNotice from '../components/DataNotice';
import Loading from '../components/Loading';
import MetricCard from '../components/MetricCard';
import Seo from '../components/Seo';
import { INDUSTRIES } from '../data/industries';
import markets from '../data/markets.json';
import { fetchProfile, fetchTopIndustries } from '../lib/api';
import { formatCurrency, formatNumber, formatPercent, marketIndustryPath, marketPath } from '../lib/format';
import { breadcrumbsSchema, datasetSchema } from '../lib/seo';
import NotFoundPage from './NotFoundPage';

export default function MarketPage() {
  const { type, stateFips, geoCode, slug } = useParams();
  const market = markets.find((item) => item.type === type && item.stateFips === stateFips && item.geoCode === geoCode && item.slug === slug);
  const [profile, setProfile] = useState(null);
  const [industryData, setIndustryData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!market) return undefined;
    const controller = new AbortController();
    setLoading(true);
    Promise.all([
      fetchProfile(market, controller.signal),
      fetchTopIndustries(market, INDUSTRIES, controller.signal),
    ]).then(([nextProfile, nextIndustries]) => {
      setProfile(nextProfile);
      setIndustryData(nextIndustries);
    }).finally(() => setLoading(false));
    return () => controller.abort();
  }, [market?.type, market?.stateFips, market?.geoCode]);

  const normalizedIndustries = useMemo(() => {
    if (!industryData?.items) return [];
    return industryData.items.map((item) => ({
      ...item,
      industry: item.industry || INDUSTRIES.find((industry) => industry.naics === item.naics),
    })).filter((item) => item.industry);
  }, [industryData]);

  if (!market) return <NotFoundPage />;
  const crumbs = [
    { to: '/', label: 'Home' },
    { to: '/markets', label: 'Markets' },
    { to: `/state/${market.stateSlug}`, label: market.stateName },
    { to: marketPath(market), label: market.name },
  ];
  const isPreview = Boolean(profile?.preview || industryData?.preview);
  const description = `${market.name}, ${market.stateAbbr} population, income, education, labor force, housing, and ${market.type === 'county' ? 'industry establishment' : 'local demographic'} data.`;
  const schema = profile ? [
    breadcrumbsSchema(crumbs),
    datasetSchema({
      name: `${market.name}, ${market.stateAbbr} local market profile`,
      description,
      path: marketPath(market),
      temporalCoverage: `${profile.year}`,
      spatialCoverage: `${market.name}, ${market.stateName}`,
    }),
  ] : breadcrumbsSchema(crumbs);

  return (
    <div className="container section">
      <Seo title={`${market.name}, ${market.stateAbbr} market profile`} description={description} path={marketPath(market)} noindex={isPreview} schema={schema} />
      <Breadcrumbs items={crumbs} />
      <header className="market-heading">
        <div><span className="market-type">{market.type}</span><h1>{market.name}, {market.stateAbbr}</h1><p>Local customer and workforce indicators from the American Community Survey{market.type === 'county' ? ', with selected County Business Patterns data.' : '.'}</p></div>
        <Link className="button button-secondary" to={`/compare?markets=${market.type}:${market.stateFips}:${market.geoCode}`}>Compare market</Link>
      </header>

      {loading && <Loading label="Loading Census data" />}
      {!loading && profile && (
        <>
          <DataNotice preview={isPreview} message={isPreview ? undefined : `${profile.year} ACS five-year estimates are survey estimates. Industry values use ${industryData?.year || 'the configured'} County Business Patterns vintage.`} />
          <div className="metric-grid">
            <MetricCard icon={Users} label="Population" value={formatNumber(profile.metrics.population)} detail={`${profile.comparisonYear || profile.year - 5} to ${profile.year} change: ${formatPercent(profile.metrics.populationChange)}`} />
            <MetricCard icon={BadgeDollarSign} label="Median household income" value={formatCurrency(profile.metrics.medianHouseholdIncome)} detail={`${profile.year} inflation-adjusted dollars`} />
            <MetricCard icon={GraduationCap} label="Bachelor's degree or higher" value={formatPercent(profile.metrics.bachelorsOrHigher)} detail="Population age 25 and older" />
            <MetricCard icon={BriefcaseBusiness} label="Labor-force participation" value={formatPercent(profile.metrics.laborForceParticipation)} detail={`Unemployment rate: ${formatPercent(profile.metrics.unemployment)}`} />
            <MetricCard icon={House} label="Homeownership" value={formatPercent(profile.metrics.homeownership)} detail={`Median gross rent: ${formatCurrency(profile.metrics.medianGrossRent)}`} />
            <MetricCard icon={MapPinned} label="Median age" value={profile.metrics.medianAge === null ? 'Not available' : `${profile.metrics.medianAge.toFixed(1)} years`} detail={`Per-capita income: ${formatCurrency(profile.metrics.perCapitaIncome)}`} />
          </div>

          <section className="two-column section-sub">
            <div>
              <h2>Customer-base context</h2>
              <p>{market.name} has an estimated population of {formatNumber(profile.metrics.population)} and median household income of {formatCurrency(profile.metrics.medianHouseholdIncome)}. These values help describe potential customer scale and spending context, but they do not measure addressable demand for a specific product.</p>
              <div className="table-wrap">
                <table>
                  <caption>Selected {profile.year} American Community Survey indicators</caption>
                  <thead><tr><th>Indicator</th><th>Value</th><th>How to read it</th></tr></thead>
                  <tbody>
                    <tr><td>Population change</td><td>{formatPercent(profile.metrics.populationChange)}</td><td>Change from the configured non-overlapping five-year comparison period</td></tr>
                    <tr><td>Per-capita income</td><td>{formatCurrency(profile.metrics.perCapitaIncome)}</td><td>Average income per resident, not household purchasing power</td></tr>
                    <tr><td>Unemployment rate</td><td>{formatPercent(profile.metrics.unemployment)}</td><td>Share of the civilian labor force that is unemployed</td></tr>
                    <tr><td>Median gross rent</td><td>{formatCurrency(profile.metrics.medianGrossRent)}</td><td>Rent plus estimated utility costs for renter-occupied units</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
            <aside className="summary-card">
              <h2>Source details</h2>
              <dl><div><dt>Dataset</dt><dd>ACS 5-Year Data Profiles</dd></div><div><dt>Vintage</dt><dd>{profile.year}</dd></div><div><dt>Geography</dt><dd>{market.type}</dd></div></dl>
              {!profile.preview && profile.sourceUrl && <p><a href={profile.sourceUrl} target="_blank" rel="noreferrer">Open the underlying Census API query</a></p>}
              <p className="source-footnote">This product uses the Census Bureau Data API but is not endorsed or certified by the Census Bureau.</p>
            </aside>
          </section>

          {market.type === 'county' ? (
            <section className="section-sub">
              <div className="section-heading compact"><div><h2>Selected local industries</h2><p>Ranked by reported establishments among the starter industry catalog.</p></div><Link to="/industries">All industries <ArrowRight size={16} /></Link></div>
              {normalizedIndustries.length ? (
                <>
                  <BarChart title={`Selected establishments in ${market.name}`} items={normalizedIndustries.slice(0, 8).map((item) => ({ label: item.industry.label, value: item.establishments }))} />
                  <div className="table-wrap">
                    <table>
                      <caption>{industryData.year} County Business Patterns selected industries</caption>
                      <thead><tr><th>Industry</th><th>Establishments</th><th>Employees</th><th>Annual payroll</th></tr></thead>
                      <tbody>{normalizedIndustries.map((item) => <tr key={item.industry.naics}><td><Link to={marketIndustryPath(market, item.industry)}>{item.industry.label}</Link></td><td>{formatNumber(item.establishments)}</td><td>{formatNumber(item.employees)}</td><td>{formatCurrency(item.annualPayroll, true)}</td></tr>)}</tbody>
                    </table>
                  </div>
                </>
              ) : <div className="empty-state">No selected industry rows were returned for this county.</div>}
            </section>
          ) : (
            <section className="notice section-sub"><BriefcaseBusiness size={20} /><div><strong>Industry data is county-based</strong><p>County Business Patterns does not publish these establishment and payroll fields at incorporated-place geography. Use this city page for customer demographics, then open a county market for industry activity.</p></div></section>
          )}

          <AdSlot />
          <section className="content-section"><h2>How to use this profile</h2><p>Start with population and income to understand broad customer scale. Use education and labor-force indicators for workforce context. On county pages, open an industry profile to see establishment and employment density. Then validate the picture with local prices, permits, zoning, competitor research, and conversations with prospective customers.</p></section>
          <section className="faq-card section-sub"><h2>Frequently asked questions</h2><details><summary>Is this a business opportunity score?</summary><p>No. MarketEntry Atlas does not score or rank the likelihood of business success.</p></details><details><summary>Why are ACS values estimates?</summary><p>The American Community Survey samples households and publishes estimates. Smaller geographies can have wider margins of error.</p></details><details><summary>Why can a live value be missing?</summary><p>A field may be unavailable because of suppression, geography coverage, upstream API behavior, or a dataset classification rule.</p></details></section>
        </>
      )}
    </div>
  );
}
