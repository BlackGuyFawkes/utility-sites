import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import StatusBanner from '../components/StatusBanner';
import Faq from '../components/Faq';
import { FailureTable } from './FailuresPage';
import { api } from '../lib/api';

export default function FailureYearPage() {
  const { year } = useParams(); const valid = /^\d{4}$/.test(year) && Number(year) >= 1934 && Number(year) <= 2100;
  const [data, setData] = useState({ failures: [], total: 0 }); const [error, setError] = useState('');
  useEffect(() => { if (valid) api.failureYear(year, { limit: 500 }).then(setData).catch((e) => setError(e.message)); }, [year, valid]);
  if (!valid) return <div className="container empty-state"><h1>Invalid archive year</h1><p>Choose a four-digit year from the failure archive.</p></div>;
  return <>
    <Seo title={`Bank Failures in ${year}`} description={`Historical FDIC bank-failure records reported for ${year}, with institution names, dates, locations, assets and resolution context.`} path={`/failures/${year}`}/>
    <div className="container"><Breadcrumbs items={[{ label: 'Failure archive', to: '/failures' }, { label: year }]}/><header className="page-header"><p className="eyebrow">Annual historical directory</p><h1>Bank failures in {year}</h1><p>These are historical records for specific legal institutions. They do not describe the current condition of banks with similar names.</p></header>{error && <StatusBanner mode="error" message={error}/>}<div className="results-heading"><h2>{data.total ? `${Number(data.total).toLocaleString()} records` : `Records for ${year}`}</h2><p>Open the official FDIC archive for event notices and resolution details.</p></div>{data.failures?.length ? <FailureTable failures={data.failures}/> : !error && <div className="panel empty-inline"><p>No records were returned for this year.</p></div>}<Faq items={[{ q: `How many banks failed in ${year}?`, a: `The count on this page is the total returned by the FDIC failure endpoint for the selected year. Source updates or corrected records can change the result.` }, { q: 'Are pre-failure assets current dollars?', a: 'They are reported historical values associated with the event record. The page does not adjust them for inflation.' }]}/></div>
  </>;
}
