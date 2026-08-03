import { ArrowRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import Seo from '../components/Seo';
import { METRIC_MAP, METRICS } from '../data/metrics';
import companies from '../data/companies.json';

export default function MetricDirectoryPage() {
  const { metricKey } = useParams();
  const metric = METRIC_MAP[metricKey];
  if (!metric) return <section className="section container"><Seo title="Metric not found" description="The requested financial metric was not found." path={location.pathname} noindex /><h1>Metric not found</h1></section>;
  return (
    <section className="section container">
      <Seo title={`${metric.label} company research`} description={`Browse public-company ${metric.label.toLowerCase()} histories reported in SEC filings.`} path={`/metrics/${metric.key}`} />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Metrics', to: `/metrics/${metric.key}` }, { label: metric.label, to: `/metrics/${metric.key}` }]} />
      <div className="page-heading"><span className="eyebrow">Standardized SEC facts</span><h1>{metric.label} histories</h1><p>{metric.description} Select a company to open its annual observations.</p></div>
      <div className="pill-links metric-switcher">{METRICS.map((item) => <Link className={item.key === metric.key ? 'active' : ''} key={item.key} to={`/metrics/${item.key}`}>{item.label}</Link>)}</div>
      <div className="company-grid section-sub">{companies.map((company) => <Link className="company-card" key={company.cik} to={`/company/${company.cik}/${company.slug}/metric/${metric.key}`}><span className="ticker-badge">{company.ticker}</span><h2>{company.name}</h2><p>View {metric.label.toLowerCase()} history</p><span>Open metric <ArrowRight size={15} /></span></Link>)}</div>
      <section className="content-section"><h2>Why values may differ across companies</h2><p>Companies can use different XBRL concepts, fiscal calendars, units, and presentation conventions. FilingMetrics maps commonly used tags but preserves the company’s reported periods and does not fabricate missing observations.</p></section>
    </section>
  );
}
