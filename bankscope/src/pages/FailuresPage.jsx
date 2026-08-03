import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import StatusBanner from '../components/StatusBanner';
import Faq from '../components/Faq';
import { api } from '../lib/api';
import years from '../data/failure-years.json';
import { formatCompactMoney, formatDate } from '../lib/format';

function FailureTable({ failures }) { return <div className="table-wrap"><table><thead><tr><th>Institution</th><th>Location</th><th>Failure date</th><th>Pre-failure assets</th><th>Acquiring institution</th></tr></thead><tbody>{failures.map((item) => <tr key={`${item.cert}-${item.failureDate}`}><td><strong>{item.name}</strong><small>FDIC #{item.cert}</small></td><td>{item.cityState || 'Not reported'}</td><td>{formatDate(item.failureDate)}</td><td>{formatCompactMoney(item.assetsBeforeFailure)}</td><td>{item.acquiringInstitution || 'Not reported'}</td></tr>)}</tbody></table></div>; }
export { FailureTable };

export default function FailuresPage() {
  const [data, setData] = useState({ failures: [], total: 0 }); const [error, setError] = useState('');
  useEffect(() => { api.failures({ limit: 75 }).then(setData).catch((e) => setError(e.message)); }, []);
  return <>
    <Seo title="U.S. Bank Failure Archive" description="Browse historical FDIC bank-failure records by year, including failure dates, locations, pre-failure assets and acquiring institutions." path="/failures"/>
    <div className="container"><Breadcrumbs items={[{ label: 'Failure archive' }]}/><header className="page-header"><p className="eyebrow">Historical FDIC records</p><h1>U.S. bank failure archive</h1><p>Review historical institution failures without treating the past record as a prediction about unrelated current banks.</p></header><div className="context-callout"><strong>Read this before using the data</strong><p>A failed institution is a specific legal entity identified by its FDIC certificate number. Similar names do not mean the same bank. Failure data is historical and does not reveal confidential supervisory ratings for current institutions.</p></div>{error && <StatusBanner mode="error" message={error}/>}<section className="section"><div className="section-heading split"><div><p className="eyebrow">Recent records</p><h2>Latest returned failures</h2><p>{data.total ? `${Number(data.total).toLocaleString()} historical records matched the current query. ` : ''}The table is ordered by failure date.</p></div></div>{data.failures?.length ? <FailureTable failures={data.failures}/> : !error && <div className="loading-panel"/>}</section>
    <section className="section section-contained"><div className="section-heading"><p className="eyebrow">Year directories</p><h2>Browse failure records by year</h2></div><div className="year-grid">{years.map((year) => <Link key={year} to={`/failures/${year}`}>{year}</Link>)}</div></section><Faq items={[{ q: 'What happens when an FDIC-insured bank fails?', a: 'The FDIC acts as receiver and uses a resolution process. The details vary by event. Use the official FDIC failure page for authoritative notices and depositor instructions.' }, { q: 'Did depositors always lose their insured money?', a: 'Deposit outcomes depend on account ownership, insurance limits and the specific resolution. This directory does not determine individual coverage.' }, { q: 'Can this archive predict the next failure?', a: 'No. Public historical records do not provide confidential supervisory information and should not be used as a failure prediction model.' }]}/></div>
  </>;
}
