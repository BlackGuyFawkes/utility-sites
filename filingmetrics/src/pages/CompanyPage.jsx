import { ExternalLink, FileText } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AdSlot from '../components/AdSlot';
import Breadcrumbs from '../components/Breadcrumbs';
import DataNotice from '../components/DataNotice';
import Loading from '../components/Loading';
import MetricCard from '../components/MetricCard';
import Seo from '../components/Seo';
import { METRICS } from '../data/metrics';
import { getCompany } from '../lib/api';
import { breadcrumbsSchema } from '../lib/seo';
import { formatDate } from '../lib/format';

export default function CompanyPage() {
  const { cik, slug } = useParams();
  const [state, setState] = useState({ loading: true, data: null, error: '' });

  useEffect(() => {
    const controller = new AbortController();
    setState({ loading: true, data: null, error: '' });
    getCompany(cik, controller.signal)
      .then((data) => setState({ loading: false, data, error: '' }))
      .catch((error) => setState({ loading: false, data: null, error: error.message }));
    return () => controller.abort();
  }, [cik]);

  if (state.loading) return <section className="section container"><Loading label="Loading company facts" /></section>;
  if (state.error || !state.data) return (
    <section className="section container">
      <Seo title="Company data unavailable" description="The requested SEC company profile could not be loaded." path={`/company/${cik}/${slug}`} noindex />
      <div className="error-card"><h1>Company data unavailable</h1><p>{state.error || 'No record was returned.'}</p><Link className="button" to="/companies">Browse companies</Link></div>
    </section>
  );

  const { company, metrics, filings, source } = state.data;
  const usefulMetricCount = Object.values(metrics).filter((series) => series.length >= 2).length;
  const path = `/company/${company.cik}/${slug}`;
  const crumbs = [{ label: 'Home', to: '/' }, { label: 'Companies', to: '/companies' }, { label: company.name, to: path }];
  return (
    <>
      <Seo
        title={`${company.name} (${company.ticker || 'SEC filer'}) financials and SEC filings`}
        description={`Review ${company.name} revenue, cash flow, assets, annual trends, and recent SEC filings from official EDGAR data.`}
        path={path}
        schema={breadcrumbsSchema(crumbs)}
        noindex={source === 'preview' || usefulMetricCount === 0}
      />
      <section className="section container">
        <Breadcrumbs items={crumbs} />
        <div className="company-heading">
          <div><span className="ticker-badge ticker-large">{company.ticker || 'SEC'}</span><h1>{company.name}</h1><p>{company.exchange || 'Exchange unavailable'} · CIK {company.cik} · SIC {company.sic || 'unavailable'}</p></div>
          <a className="button button-secondary" href={`https://www.sec.gov/edgar/browse/?CIK=${company.cik}`} target="_blank" rel="noreferrer">Open SEC profile <ExternalLink size={16} /></a>
        </div>
        <DataNotice preview={source === 'preview'} />
        <div className="summary-card">
          <h2>{company.name} financial overview</h2>
          <p>This page organizes standardized facts filed by {company.name}. Values reflect the company’s own fiscal periods and can be revised by later filings or amendments.</p>
          <dl>
            <div><dt>Fiscal year end</dt><dd>{company.fiscalYearEnd || 'Not available'}</dd></div>
            <div><dt>State of incorporation</dt><dd>{company.stateOfIncorporation || 'Not available'}</dd></div>
            <div><dt>Latest filing</dt><dd>{filings[0] ? formatDate(filings[0].filingDate) : 'Not available'}</dd></div>
          </dl>
        </div>
        <AdSlot />
        <div className="section-heading compact"><div><span className="eyebrow">Annual facts</span><h2>Key financial metrics</h2></div></div>
        <div className="metric-grid">
          {METRICS.map((metric) => <MetricCard key={metric.key} metric={metric} series={metrics[metric.key] || []} companyPath={path} />)}
        </div>

        <div className="two-column section-sub">
          <section>
            <div className="section-heading compact"><h2>Recent SEC filings</h2><Link to={`${path}/filings`}>View all</Link></div>
            <div className="filing-list">
              {filings.slice(0, 8).map((filing) => (
                <a key={filing.accessionNumber} href={filing.url} target="_blank" rel="noreferrer">
                  <FileText size={18} /><span><strong>{filing.form}</strong><small>{formatDate(filing.filingDate)} · {filing.primaryDocument}</small></span><ExternalLink size={15} />
                </a>
              ))}
              {!filings.length && <p className="empty-state">No recent filings were returned.</p>}
            </div>
          </section>
          <aside className="faq-card">
            <h2>Frequently asked questions</h2>
            <details><summary>Are these numbers audited?</summary><p>Some values come from audited annual statements, while quarterly and other filings can have different assurance levels. Open the original filing to confirm context.</p></details>
            <details><summary>Why can a prior year change?</summary><p>Amendments, restatements, taxonomy changes, and later comparative filings can revise previously reported facts.</p></details>
            <details><summary>Does FilingMetrics rate this company?</summary><p>No. The site presents reported facts and filing links without buy, sell, safety, or quality ratings.</p></details>
          </aside>
        </div>
      </section>
    </>
  );
}
