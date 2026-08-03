import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import Loading from '../components/Loading';
import Seo from '../components/Seo';
import { METRICS } from '../data/metrics';
import { getCompany } from '../lib/api';
import { formatMetricValue } from '../lib/format';

export default function ComparePage() {
  const [params] = useSearchParams();
  const ciks = (params.get('ciks') || '').split(',').map((v) => v.trim()).filter(Boolean).slice(0, 3);
  const [state, setState] = useState({ loading: Boolean(ciks.length), companies: [], error: '' });
  useEffect(() => {
    if (!ciks.length) return;
    const controller = new AbortController();
    Promise.all(ciks.map((cik) => getCompany(cik, controller.signal))).then((companies) => setState({ loading: false, companies, error: '' })).catch((e) => setState({ loading: false, companies: [], error: e.message }));
    return () => controller.abort();
  }, [ciks.join(',')]);
  return (
    <section className="section container">
      <Seo title="Compare company financial facts" description="Compare selected company facts from SEC filings." path={`/compare?ciks=${encodeURIComponent(ciks.join(','))}`} noindex />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Compare', to: '/compare' }]} />
      <div className="page-heading"><h1>Compare company facts</h1><p>Comparison URLs are user generated and excluded from the sitemap.</p></div>
      {!ciks.length && <div className="error-card"><p>Add up to three comma-separated CIKs using the <code>ciks</code> query parameter.</p><Link to="/companies">Browse companies</Link></div>}
      {state.loading && <Loading label="Loading comparison" />}
      {state.error && <div className="error-card"><p>{state.error}</p></div>}
      {!!state.companies.length && <div className="table-wrap"><table><thead><tr><th>Metric</th>{state.companies.map((item) => <th key={item.company.cik}>{item.company.name}</th>)}</tr></thead><tbody>{METRICS.map((metric) => <tr key={metric.key}><th>{metric.label}</th>{state.companies.map((item) => { const latest = (item.metrics[metric.key] || []).at(-1); return <td key={item.company.cik}>{latest ? formatMetricValue(latest.value, metric.format) : 'Not available'}</td>; })}</tr>)}</tbody></table></div>}
    </section>
  );
}
