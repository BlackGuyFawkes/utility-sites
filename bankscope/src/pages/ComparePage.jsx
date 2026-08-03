import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import StatusBanner from '../components/StatusBanner';
import TrendChart from '../components/TrendChart';
import { api } from '../lib/api';
import { formatCompactMoney, formatPercent } from '../lib/format';

function value(bankData, field) { const latest = bankData?.financials?.[0]; return latest?.[field] ?? bankData?.bank?.[field] ?? null; }
function ComparisonColumn({ data }) { const bank = data.bank; return <article className="compare-column"><header><span className={bank.active ? 'status-pill active' : 'status-pill inactive'}>{bank.active ? 'Active' : 'Inactive'}</span><h2>{bank.name}</h2><p>{[bank.city, bank.stateCode].filter(Boolean).join(', ')} · FDIC #{bank.cert}</p></header><dl className="data-list"><div><dt>Assets</dt><dd>{formatCompactMoney(value(data, 'assets'))}</dd></div><div><dt>Deposits</dt><dd>{formatCompactMoney(value(data, 'deposits'))}</dd></div><div><dt>Net income</dt><dd>{formatCompactMoney(value(data, 'netIncome'))}</dd></div><div><dt>ROA</dt><dd>{formatPercent(value(data, 'roa'))}</dd></div><div><dt>ROE</dt><dd>{formatPercent(value(data, 'roe'))}</dd></div><div><dt>Reported offices</dt><dd>{bank.offices ?? 'Not reported'}</dd></div><div><dt>Charter class</dt><dd>{bank.charterClass || 'Not reported'}</dd></div></dl><TrendChart rows={data.financials} field="assets" label="Assets"/></article>; }

export default function ComparePage() {
  const [params, setParams] = useSearchParams(); const a = params.get('a') || ''; const b = params.get('b') || '';
  const [form, setForm] = useState({ a, b }); const [left, setLeft] = useState(null); const [right, setRight] = useState(null); const [error, setError] = useState(''); const [loading, setLoading] = useState(false);
  useEffect(() => { setForm({ a, b }); if (!a && !b) return; setLoading(true); setError(''); Promise.all([a ? api.bank(a) : Promise.resolve(null), b ? api.bank(b) : Promise.resolve(null)]).then(([first, second]) => { setLeft(first); setRight(second); }).catch((e) => setError(e.message)).finally(() => setLoading(false)); }, [a, b]);
  const submit = (event) => { event.preventDefault(); const next = {}; if (/^\d+$/.test(form.a.trim())) next.a = form.a.trim(); if (/^\d+$/.test(form.b.trim())) next.b = form.b.trim(); setParams(next); };
  return <>
    <Seo title="Compare Two U.S. Banks" description="Compare public FDIC institution and financial data for two certificate numbers side by side." path="/compare" noindex/>
    <div className="container"><Breadcrumbs items={[{ label: 'Compare' }]}/><header className="page-header"><p className="eyebrow">Side-by-side public data</p><h1>Compare two bank profiles</h1><p>Enter FDIC certificate numbers. The comparison is descriptive and does not produce a winner or safety rating.</p></header><form className="compare-form" onSubmit={submit}><label>First FDIC certificate<input inputMode="numeric" value={form.a} onChange={(e) => setForm({ ...form, a: e.target.value.replace(/\D/g, '') })} placeholder="Example: 628"/></label><span>versus</span><label>Second FDIC certificate<input inputMode="numeric" value={form.b} onChange={(e) => setForm({ ...form, b: e.target.value.replace(/\D/g, '') })} placeholder="Enter certificate"/></label><button className="button" type="submit">Compare</button></form>{error && <StatusBanner mode="error" message={error}/>}<div className="context-callout"><strong>Comparison limitation</strong><p>Large differences can reflect business model, reporting period, merger history and institution size. Do not interpret one ratio or raw total as an official assessment.</p></div>{loading && <div className="loading-panel"/>}<div className="compare-grid">{left && <ComparisonColumn data={left}/>} {right && <ComparisonColumn data={right}/>}</div>{!loading && !left && !right && <div className="empty-state panel"><h2>Choose two certificate numbers</h2><p>Find a certificate number on any bank profile or in the official FDIC BankFind tool.</p></div>}</div>
  </>;
}
