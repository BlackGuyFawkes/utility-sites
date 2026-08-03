import { ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import DataNotice from '../components/DataNotice';
import Loading from '../components/Loading';
import Seo from '../components/Seo';
import TrendChart from '../components/TrendChart';
import { METRIC_MAP, METRICS } from '../data/metrics';
import { getCompany } from '../lib/api';
import { formatDate, formatMetricValue } from '../lib/format';

export default function MetricPage() {
  const { cik, slug, metricKey } = useParams();
  const metric = METRIC_MAP[metricKey];
  const [state, setState] = useState({ loading: true, data: null, error: '' });
  useEffect(() => {
    if (!metric) return setState({ loading: false, data: null, error: 'Unknown metric.' });
    const controller = new AbortController();
    getCompany(cik, controller.signal).then((data) => setState({ loading: false, data, error: '' })).catch((e) => setState({ loading: false, data: null, error: e.message }));
    return () => controller.abort();
  }, [cik, metricKey]);

  if (state.loading) return <section className="section container"><Loading label="Loading metric history" /></section>;
  if (!metric || state.error || !state.data) return <section className="section container"><Seo title="Metric unavailable" description="This metric page is unavailable." path={location.pathname} noindex /><div className="error-card"><h1>Metric unavailable</h1><p>{state.error}</p></div></section>;

  const { company, metrics, source } = state.data;
  const series = metrics[metric.key] || [];
  const companyPath = `/company/${company.cik}/${slug}`;
  const path = `${companyPath}/metric/${metric.key}`;
  return (
    <section className="section container">
      <Seo title={`${company.name} ${metric.seo}`} description={`Explore ${company.name} ${metric.label.toLowerCase()} by fiscal year using standardized SEC filing data.`} path={path} noindex={series.length < 2} />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Companies', to: '/companies' }, { label: company.name, to: companyPath }, { label: metric.label, to: path }]} />
      <div className="page-heading"><span className="eyebrow">{company.ticker || 'SEC filer'} financial history</span><h1>{company.name} {metric.label.toLowerCase()}</h1><p>{metric.description}</p></div>
      <DataNotice preview={source === 'preview'} />
      <TrendChart series={series} format={metric.format} label={`${company.name} ${metric.label}`} />
      <div className="table-wrap">
        <table><caption>{metric.label} observations found in SEC company facts</caption><thead><tr><th>Fiscal year</th><th>Value</th><th>Filed</th><th>Form</th><th>Source</th></tr></thead><tbody>
          {series.map((row) => <tr key={`${row.fy}-${row.filed}-${row.value}`}><td>{row.fy}</td><td>{formatMetricValue(row.value, metric.format, false)}</td><td>{formatDate(row.filed)}</td><td>{row.form || '—'}</td><td>{row.url ? <a href={row.url} target="_blank" rel="noreferrer">SEC filing <ExternalLink size={13} /></a> : 'Unavailable'}</td></tr>)}
        </tbody></table>
      </div>
      {!series.length && <p className="empty-state">No standardized annual observations were found for this metric. FilingMetrics does not estimate missing values.</p>}
      <section className="content-section"><h2>How to interpret this page</h2><p>Compare periods carefully. Fiscal-year length, acquisitions, discontinued operations, accounting changes, and restatements can make two periods less comparable than they appear.</p><h2>Related metrics</h2><div className="pill-links">{METRICS.filter((item) => item.key !== metric.key).slice(0, 6).map((item) => <Link key={item.key} to={`${companyPath}/metric/${item.key}`}>{item.label}</Link>)}</div></section>
    </section>
  );
}
