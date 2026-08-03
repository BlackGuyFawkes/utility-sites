import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import BankCard from '../components/BankCard';
import StatusBanner from '../components/StatusBanner';
import Faq from '../components/Faq';
import { api } from '../lib/api';
import { cities, cityPath, stateByCode } from '../lib/catalog';

export default function StatePage() {
  const { code } = useParams(); const state = stateByCode(code); const [data, setData] = useState({ banks: [], total: 0 }); const [error, setError] = useState('');
  useEffect(() => { if (!state) return; api.state(state.code, { limit: 100 }).then(setData).catch((e) => setError(e.message)); }, [state?.code]);
  const localCities = useMemo(() => cities.filter((city) => city.stateCode === state?.code), [state?.code]);
  if (!state) return <div className="container empty-state"><h1>State not found</h1><p>The requested state code is not in the directory.</p></div>;
  const description = `Explore active FDIC-insured banks headquartered in ${state.name}, including reported assets, deposits, profitability and branch counts.`;
  return <>
    <Seo title={`Banks in ${state.name}`} description={description} path={`/state/${state.code.toLowerCase()}`}/>
    <div className="container"><Breadcrumbs items={[{ label: 'States', to: '/states' }, { label: state.name }]}/><header className="page-header"><p className="eyebrow">{state.code} institution directory</p><h1>Banks headquartered in {state.name}</h1><p>{description} Headquarters location does not limit where an institution can operate branches.</p></header>{error && <StatusBanner mode="error" message={error}/>}<div className="results-heading"><h2>{data.total ? `${Number(data.total).toLocaleString()} active institutions` : 'Active institutions'}</h2><p>Sorted by reported assets. Financial values can reflect different reporting dates; open a profile for context.</p></div><div className="card-grid three">{data.banks?.map((bank) => <BankCard bank={bank} key={bank.cert}/>)}</div>{!data.banks?.length && !error && <div className="loading-grid"><span/><span/><span/></div>}
    {localCities.length > 0 && <section className="section"><div className="section-heading"><p className="eyebrow">Branch directories</p><h2>Major {state.name} city pages</h2></div><div className="directory-grid">{localCities.map((city) => <Link className="directory-card" key={city.slug} to={cityPath(city)}><strong>{city.name}, {city.stateCode}</strong><span>View reported branches →</span></Link>)}</div></section>}
    <Faq items={[{ q: `What does “banks in ${state.name}” mean here?`, a: `This page lists active institutions whose headquarters state is reported as ${state.name}. It is not a complete list of every branch physically located in the state.` }, { q: 'Which number is best for comparing bank size?', a: 'Total assets and total deposits are common size measures, but they answer different questions. BankScope shows both and identifies the reporting context rather than reducing them to one grade.' }, { q: 'Are the newest institutions always smaller?', a: 'Not necessarily. Establishment dates, mergers, charter changes and acquisitions can affect how institution history appears. Use the official FDIC history tools for transaction-level research.' }]}/></div>
  </>;
}
