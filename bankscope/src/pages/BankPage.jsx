import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import MetricCard from '../components/MetricCard';
import TrendChart from '../components/TrendChart';
import SourceNotice from '../components/SourceNotice';
import StatusBanner from '../components/StatusBanner';
import Faq from '../components/Faq';
import AdSlot from '../components/AdSlot';
import { BuildingIcon, ChartIcon, ExternalIcon, MapPinIcon, ShieldIcon } from '../components/Icons';
import { api } from '../lib/api';
import { bankPath, stateByCode } from '../lib/catalog';
import { formatCompactMoney, formatDate, formatMoney, formatPercent, ratio } from '../lib/format';
import { SITE } from '../config/site';

function changePercent(current, previous) {
  const a = Number(current), b = Number(previous);
  return Number.isFinite(a) && Number.isFinite(b) && b !== 0 ? ((a - b) / Math.abs(b)) * 100 : null;
}
function direction(value) {
  if (!Number.isFinite(value)) return 'not enough data to calculate a change';
  if (Math.abs(value) < .05) return 'was broadly unchanged';
  return `${value > 0 ? 'increased' : 'decreased'} ${Math.abs(value).toFixed(1)}%`;
}

export default function BankPage() {
  const { cert } = useParams();
  const [data, setData] = useState(null); const [error, setError] = useState(''); const [loading, setLoading] = useState(true);
  useEffect(() => { setLoading(true); setError(''); api.bank(cert).then(setData).catch((e) => setError(e.message)).finally(() => setLoading(false)); }, [cert]);
  const bank = data?.bank; const latest = data?.financials?.[0]; const oldest = data?.financials?.[data?.financials?.length - 1];
  const analysis = useMemo(() => {
    if (!bank) return null;
    const depositShare = ratio(latest?.deposits ?? bank.deposits, latest?.assets ?? bank.assets);
    const loanShare = ratio(latest?.loans, latest?.assets ?? bank.assets);
    return {
      depositShare, loanShare,
      assetChange: changePercent(latest?.assets, oldest?.assets),
      depositChange: changePercent(latest?.deposits, oldest?.deposits)
    };
  }, [bank, latest, oldest]);

  if (loading) return <div className="container page-loading"><div className="loading-bar"/><div className="loading-panel"/></div>;
  if (error || !bank) return <><Seo title="Bank profile unavailable" description="The requested FDIC bank profile could not be loaded." path={`/bank/${cert}`} noindex/><div className="container empty-state"><h1>Bank profile unavailable</h1><p>{error || 'No institution was found for that certificate number.'}</p><Link className="button" to="/search">Search institutions</Link></div></>;

  const state = stateByCode(bank.stateCode);
  const reportDate = latest?.reportDate ? formatDate(latest.reportDate) : bank.updated ? formatDate(bank.updated) : null;
  const description = `FDIC profile for ${bank.name}: reported assets, deposits, profitability, branch information, charter details and quarterly trends.`;
  const canonical = bankPath(bank);
  const schema = [{ '@context': 'https://schema.org', '@type': 'BankOrCreditUnion', name: bank.name, url: `${SITE.url}${canonical}`, address: bank.city ? { '@type': 'PostalAddress', streetAddress: bank.address || undefined, addressLocality: bank.city, addressRegion: bank.stateCode, postalCode: bank.zip } : undefined }, { '@context': 'https://schema.org', '@type': 'Dataset', name: `${bank.name} public bank profile`, description, creator: { '@type': 'Organization', name: 'Federal Deposit Insurance Corporation' }, isBasedOn: SITE.sourceUrl, temporalCoverage: reportDate || undefined }];
  return <>
    <Seo title={`${bank.name} — FDIC Profile and Financials`} description={description} path={canonical} schema={schema}/>
    <div className="container"><Breadcrumbs items={[{ label: 'Banks', to: '/banks' }, { label: bank.name }]}/>
      <header className="profile-header"><div><div className="profile-kicker"><span className={bank.active ? 'status-pill active' : 'status-pill inactive'}>{bank.active ? 'Active institution' : 'Inactive institution'}</span><span>FDIC certificate #{bank.cert}</span></div><h1>{bank.name}</h1><p>{[bank.city, bank.stateCode].filter(Boolean).join(', ')}{bank.established ? ` · Established ${formatDate(bank.established)}` : ''}</p><div className="profile-actions">{bank.website && <a className="button" href={bank.website} target="_blank" rel="noreferrer">Official website <ExternalIcon/></a>}<Link className="button secondary" to={`/compare?a=${encodeURIComponent(bank.cert)}`}>Compare this bank</Link>{state && <Link className="text-link" to={`/state/${state.code.toLowerCase()}`}>Banks in {state.name} →</Link>}</div></div><div className="certificate-card"><ShieldIcon/><strong>Verify the legal institution</strong><p>Match the bank name and FDIC certificate number against account documents and the official FDIC record.</p><a href={`https://banks.data.fdic.gov/bankfind-suite/bankfind/details/${bank.cert}`} target="_blank" rel="noreferrer">Open official FDIC profile →</a></div></header>
      {data.partial && <StatusBanner mode="info" message="The institution profile loaded, but one or more supplemental FDIC endpoints were temporarily unavailable. Missing sections are left blank rather than estimated."/>}

      <section className="metric-grid six"><MetricCard label="Reported assets" value={formatCompactMoney(latest?.assets ?? bank.assets)} note={reportDate || 'Latest available'} icon={<BuildingIcon/>}/><MetricCard label="Reported deposits" value={formatCompactMoney(latest?.deposits ?? bank.deposits)} note={analysis?.depositShare != null ? `${analysis.depositShare.toFixed(1)}% of assets` : 'Latest available'} icon={<ShieldIcon/>}/><MetricCard label="Net income" value={formatCompactMoney(latest?.netIncome ?? bank.netIncome)} note="Reporting-period value" icon={<ChartIcon/>}/><MetricCard label="Return on assets" value={formatPercent(latest?.roa ?? bank.roa)} note="Reported annualized ratio"/><MetricCard label="Return on equity" value={formatPercent(latest?.roe ?? bank.roe)} note="Reported annualized ratio"/><MetricCard label="Reported offices" value={bank.offices ?? data.branches?.length ?? 'Not reported'} note={data.branches?.length === 100 ? 'Branch preview limited to 100' : 'Institution total when available'} icon={<MapPinIcon/>}/></section>

      <section className="section two-column chart-section"><div><div className="section-heading"><p className="eyebrow">Quarterly history</p><h2>Assets and deposits over time</h2><p>The charts use the available FDIC financial records returned for this certificate number. They are descriptive, not forecasts.</p></div><TrendChart rows={data.financials} field="assets" label="Assets"/><TrendChart rows={data.financials} field="deposits" label="Deposits"/></div><aside className="explanation-block"><h3>What changed across the displayed periods?</h3><p>Reported assets {direction(analysis?.assetChange)} from the oldest displayed quarter to the latest.</p><p>Reported deposits {direction(analysis?.depositChange)} over the same displayed span.</p>{analysis?.loanShare != null && <p>Net loans represent approximately <strong>{analysis.loanShare.toFixed(1)}%</strong> of the latest reported assets.</p>}<p>These comparisons can be affected by mergers, acquisitions, accounting changes and the number of quarters returned. Review the dates before drawing conclusions.</p></aside></section>

      <AdSlot/>
      <section className="section"><div className="section-heading"><p className="eyebrow">Reported snapshot</p><h2>Financial and institution details</h2></div><div className="definition-grid"><dl className="data-list"><div><dt>Latest report date</dt><dd>{reportDate || 'Not reported'}</dd></div><div><dt>Total assets</dt><dd>{formatMoney(latest?.assets ?? bank.assets)}</dd></div><div><dt>Total deposits</dt><dd>{formatMoney(latest?.deposits ?? bank.deposits)}</dd></div><div><dt>Domestic deposits</dt><dd>{formatMoney(latest?.domesticDeposits ?? bank.domesticDeposits)}</dd></div><div><dt>Net loans and leases</dt><dd>{formatMoney(latest?.loans)}</dd></div><div><dt>Equity capital</dt><dd>{formatMoney(latest?.equity)}</dd></div><div><dt>Net interest margin</dt><dd>{formatPercent(latest?.netInterestMargin)}</dd></div></dl><dl className="data-list"><div><dt>FDIC certificate number</dt><dd>{bank.cert}</dd></div><div><dt>Institution status</dt><dd>{bank.active ? 'Active' : 'Inactive'}</dd></div><div><dt>Charter class</dt><dd>{bank.charterClass || 'Not reported'}</dd></div><div><dt>Primary regulator code</dt><dd>{bank.regulator || 'Not reported'}</dd></div><div><dt>Specialty group</dt><dd>{bank.specialty || 'Not reported'}</dd></div><div><dt>Headquarters</dt><dd>{[bank.address, bank.city, bank.stateCode, bank.zip].filter(Boolean).join(', ') || 'Not reported'}</dd></div><div><dt>FDIC insured since</dt><dd>{bank.insuredSince ? formatDate(bank.insuredSince) : 'Not reported'}</dd></div></dl></div></section>

      <section className="section"><div className="section-heading split"><div><p className="eyebrow">Physical footprint</p><h2>Reported branch locations</h2><p>The table shows up to 100 location records returned by the FDIC locations endpoint.</p></div><Link className="button secondary" to="/cities">Browse city branch pages</Link></div>{data.branches?.length ? <div className="table-wrap"><table><thead><tr><th>Office</th><th>Address</th><th>City</th><th>Service type</th></tr></thead><tbody>{data.branches.slice(0, 25).map((branch) => <tr key={branch.id || `${branch.address}-${branch.zip}`}><td>{branch.officeName || bank.name}</td><td>{branch.address || 'Not reported'}</td><td>{[branch.city, branch.stateCode, branch.zip].filter(Boolean).join(', ')}</td><td>{branch.serviceType || 'Not reported'}</td></tr>)}</tbody></table></div> : <div className="panel empty-inline"><p>No branch records were returned in the current request. This can occur for institutions without traditional offices or during an upstream error.</p></div>}</section>

      {data.failure && <section className="section warning-section"><div className="section-heading"><p className="eyebrow">Historical failure record</p><h2>This certificate appears in the FDIC failure dataset</h2></div><div className="failure-highlight"><div><strong>{formatDate(data.failure.failureDate)}</strong><span>Failure date</span></div><div><strong>{data.failure.acquiringInstitution || 'Not reported'}</strong><span>Acquiring institution</span></div><div><strong>{formatCompactMoney(data.failure.assetsBeforeFailure)}</strong><span>Pre-failure assets</span></div><div><strong>{data.failure.resolutionType || 'Not reported'}</strong><span>Resolution type</span></div></div><p>This is a historical event record. It should not be applied to a different current institution with a similar name.</p></section>}

      <SourceNotice reportDate={reportDate}/>
      <Faq items={[{ q: `Is ${bank.name} FDIC-insured?`, a: `The institution record returned for FDIC certificate #${bank.cert} is marked ${bank.active ? 'active' : 'inactive'} in the current API response. Verify current coverage, account ownership category and deposit limits with the official FDIC tools.` }, { q: 'Are assets the same as customer deposits?', a: 'No. Assets can include loans, securities, cash and other reported items. Deposits are a funding category and are shown separately.' }, { q: 'Does positive net income mean the bank is safe?', a: 'Not by itself. A single profitability measure cannot establish overall safety. BankScope deliberately avoids a simplified safety score and links to the official source.' }, { q: 'Why are only some branches displayed?', a: 'The profile limits the branch preview for performance. The institution’s reported office count may be larger than the number of rows shown.' }]}/>
    </div>
  </>;
}
