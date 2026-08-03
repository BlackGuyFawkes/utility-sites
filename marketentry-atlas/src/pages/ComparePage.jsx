import { BarChart3, Plus, X } from '../components/icons';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import BarChart from '../components/BarChart';
import Breadcrumbs from '../components/Breadcrumbs';
import DataNotice from '../components/DataNotice';
import Loading from '../components/Loading';
import Seo from '../components/Seo';
import markets from '../data/markets.json';
import { fetchProfile } from '../lib/api';
import { formatCurrency, formatNumber, formatPercent, marketPath } from '../lib/format';

function marketKey(market) {
  return `${market.type}:${market.stateFips}:${market.geoCode}`;
}

function findMarket(key) {
  const [type, stateFips, geoCode] = String(key || '').split(':');
  return markets.find((market) => market.type === type && market.stateFips === stateFips && market.geoCode === geoCode);
}

export default function ComparePage() {
  const [params, setParams] = useSearchParams();
  const initialKeys = (params.get('markets') || '').split(',').filter(Boolean).slice(0, 3);
  const [selected, setSelected] = useState(() => initialKeys.map(findMarket).filter(Boolean));
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const keys = (params.get('markets') || '').split(',').filter(Boolean).slice(0, 3);
    setSelected(keys.map(findMarket).filter(Boolean));
  }, [params]);

  useEffect(() => {
    if (!selected.length) { setProfiles([]); return undefined; }
    const controller = new AbortController();
    setLoading(true);
    Promise.all(selected.map(async (market) => ({ market, profile: await fetchProfile(market, controller.signal) })))
      .then(setProfiles)
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [selected.map(marketKey).join(',')]);

  const remaining = useMemo(() => markets.filter((market) => !selected.some((item) => marketKey(item) === marketKey(market))), [selected]);
  const preview = profiles.some((item) => item.profile.preview);

  function addMarket(event) {
    const market = findMarket(event.target.value);
    if (!market || selected.length >= 3) return;
    const next = [...selected, market];
    setParams({ markets: next.map(marketKey).join(',') });
    event.target.value = '';
  }

  function removeMarket(key) {
    const next = selected.filter((market) => marketKey(market) !== key);
    if (next.length) setParams({ markets: next.map(marketKey).join(',') });
    else setParams({});
  }

  const crumbs = [{ to: '/', label: 'Home' }, { to: '/compare', label: 'Compare markets' }];
  return (
    <div className="container section">
      <Seo title="Compare U.S. local markets" description="Compare population, income, education, labor, housing, and growth indicators across selected markets." path="/compare" noindex />
      <Breadcrumbs items={crumbs} />
      <header className="page-heading"><span className="eyebrow">Interactive research</span><h1>Compare local markets</h1><p>Select up to three cities or counties. Comparison pages are user generated and excluded from the sitemap.</p></header>

      <div className="compare-picker">
        <div className="selected-markets">
          {selected.map((market) => <span key={marketKey(market)}>{market.name}, {market.stateAbbr}<button type="button" onClick={() => removeMarket(marketKey(market))} aria-label={`Remove ${market.name}`}><X size={15} /></button></span>)}
        </div>
        {selected.length < 3 && <label className="select-field"><Plus size={18} /><span className="sr-only">Add a market</span><select defaultValue="" onChange={addMarket}><option value="" disabled>Add a market</option>{remaining.map((market) => <option value={marketKey(market)} key={marketKey(market)}>{market.name}, {market.stateAbbr} ({market.type})</option>)}</select></label>}
      </div>

      {!selected.length && <div className="empty-state"><BarChart3 size={24} /><p>Add at least one market to begin.</p></div>}
      {loading && <Loading label="Loading market profiles" />}
      {!loading && profiles.length > 0 && <>
        {preview && <DataNotice preview />}
        <div className="table-wrap compare-table">
          <table>
            <caption>Selected American Community Survey indicators</caption>
            <thead><tr><th>Indicator</th>{profiles.map(({ market }) => <th key={marketKey(market)}><Link to={marketPath(market)}>{market.name}, {market.stateAbbr}</Link></th>)}</tr></thead>
            <tbody>
              <tr><td>Population</td>{profiles.map(({ market, profile }) => <td key={marketKey(market)}>{formatNumber(profile.metrics.population)}</td>)}</tr>
              <tr><td>Population change</td>{profiles.map(({ market, profile }) => <td key={marketKey(market)}>{formatPercent(profile.metrics.populationChange)}</td>)}</tr>
              <tr><td>Median household income</td>{profiles.map(({ market, profile }) => <td key={marketKey(market)}>{formatCurrency(profile.metrics.medianHouseholdIncome)}</td>)}</tr>
              <tr><td>Per-capita income</td>{profiles.map(({ market, profile }) => <td key={marketKey(market)}>{formatCurrency(profile.metrics.perCapitaIncome)}</td>)}</tr>
              <tr><td>Bachelor's degree or higher</td>{profiles.map(({ market, profile }) => <td key={marketKey(market)}>{formatPercent(profile.metrics.bachelorsOrHigher)}</td>)}</tr>
              <tr><td>Labor-force participation</td>{profiles.map(({ market, profile }) => <td key={marketKey(market)}>{formatPercent(profile.metrics.laborForceParticipation)}</td>)}</tr>
              <tr><td>Unemployment rate</td>{profiles.map(({ market, profile }) => <td key={marketKey(market)}>{formatPercent(profile.metrics.unemployment)}</td>)}</tr>
              <tr><td>Homeownership</td>{profiles.map(({ market, profile }) => <td key={marketKey(market)}>{formatPercent(profile.metrics.homeownership)}</td>)}</tr>
              <tr><td>Median gross rent</td>{profiles.map(({ market, profile }) => <td key={marketKey(market)}>{formatCurrency(profile.metrics.medianGrossRent)}</td>)}</tr>
            </tbody>
          </table>
        </div>
        <section className="section-sub"><h2>Population comparison</h2><BarChart title="Population comparison" items={profiles.map(({ market, profile }) => ({ label: `${market.name}, ${market.stateAbbr}`, value: profile.metrics.population }))} /></section>
        <section className="content-section"><h2>Comparison limits</h2><p>Different geographies can overlap. A city and its containing county should not be added together. Differences in population size, commuting patterns, industry mix, cost structure, and margins of error matter when interpreting the table.</p></section>
      </>}
    </div>
  );
}
