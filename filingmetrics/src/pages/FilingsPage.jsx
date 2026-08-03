import { ExternalLink, FileText } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import Loading from '../components/Loading';
import Seo from '../components/Seo';
import { getCompany, getFilings } from '../lib/api';
import { formatDate } from '../lib/format';

const FORMS = ['', '10-K', '10-Q', '8-K', 'DEF 14A'];

export default function FilingsPage() {
  const { cik, slug } = useParams();
  const [params, setParams] = useSearchParams();
  const form = params.get('form') || '';
  const [state, setState] = useState({ loading: true, company: null, filings: [], error: '' });
  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: '' }));
    Promise.all([getCompany(cik, controller.signal), getFilings(cik, form, controller.signal)])
      .then(([companyData, filingData]) => setState({ loading: false, company: companyData.company, filings: filingData.filings || [], error: '' }))
      .catch((e) => setState({ loading: false, company: null, filings: [], error: e.message }));
    return () => controller.abort();
  }, [cik, form]);

  if (state.loading) return <section className="section container"><Loading label="Loading filings" /></section>;
  if (state.error || !state.company) return <section className="section container"><div className="error-card"><h1>Filings unavailable</h1><p>{state.error}</p></div></section>;
  const companyPath = `/company/${state.company.cik}/${slug}`;
  const path = `${companyPath}/filings`;
  return (
    <section className="section container">
      <Seo title={`${state.company.name} SEC filings`} description={`Browse recent ${state.company.name} SEC filings, including annual, quarterly, and current reports.`} path={path} noindex={!state.filings.length} />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Companies', to: '/companies' }, { label: state.company.name, to: companyPath }, { label: 'Filings', to: path }]} />
      <div className="page-heading"><span className="eyebrow">Official EDGAR archive links</span><h1>{state.company.name} SEC filings</h1><p>Filter recent filing records and open the original document on SEC.gov.</p></div>
      <div className="filter-pills" aria-label="Filter by filing form">{FORMS.map((value) => <button className={form === value ? 'active' : ''} key={value || 'all'} type="button" onClick={() => setParams(value ? { form: value } : {})}>{value || 'All forms'}</button>)}</div>
      <div className="filing-list filing-list-large">
        {state.filings.map((filing) => <a key={filing.accessionNumber} href={filing.url} target="_blank" rel="noreferrer"><FileText size={20} /><span><strong>{filing.form}</strong><small>Filed {formatDate(filing.filingDate)} · Report date {formatDate(filing.reportDate)} · {filing.primaryDocument}</small></span><ExternalLink size={16} /></a>)}
      </div>
      {!state.filings.length && <p className="empty-state">No recent filings matched this filter.</p>}
      <p className="source-footnote">Filing links open on SEC.gov. FilingMetrics does not alter the underlying documents.</p>
    </section>
  );
}
