import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import MetricCard from '../components/MetricCard';
import StatusBanner from '../components/StatusBanner';
import Faq from '../components/Faq';
import { BuildingIcon, MapPinIcon } from '../components/Icons';
import { api } from '../lib/api';
import { bankPath, cityByRoute, stateByCode } from '../lib/catalog';

export default function CityPage() {
  const { state, slug } = useParams(); const city = cityByRoute(state, slug); const region = stateByCode(state);
  const [data, setData] = useState(null); const [error, setError] = useState('');
  useEffect(() => { if (!city) return; api.city(city.stateCode, city.name, { limit: 500 }).then(setData).catch((e) => setError(e.message)); }, [city?.name, city?.stateCode]);
  if (!city) return <div className="container empty-state"><h1>City page not found</h1><p>The requested city is not in the published directory.</p></div>;
  const description = `Explore FDIC-reported bank branches in ${city.name}, ${city.stateCode}, grouped by legal institution and certificate number.`;
  return <>
    <Seo title={`Bank Branches in ${city.name}, ${city.stateCode}`} description={description} path={`/city/${city.stateCode.toLowerCase()}/${city.slug}`}/>
    <div className="container"><Breadcrumbs items={[{ label: 'Branch cities', to: '/cities' }, { label: `${city.name}, ${city.stateCode}` }]}/><header className="page-header"><p className="eyebrow">Local banking footprint</p><h1>Bank branches in {city.name}, {city.stateCode}</h1><p>{description} Confirm hours and current operating status with the institution before visiting.</p></header>{error && <StatusBanner mode="error" message={error}/>}<div className="metric-grid three"><MetricCard label="Returned branch records" value={data?.totalBranches?.toLocaleString() ?? 'Loading'} note="May exceed the displayed table" icon={<MapPinIcon/>}/><MetricCard label="Distinct institutions" value={data?.banks?.length ?? 'Loading'} note="Grouped by FDIC certificate" icon={<BuildingIcon/>}/><MetricCard label="Directory region" value={region?.name || city.stateCode} note="Branch location, not headquarters"/></div>
    <section className="section"><div className="section-heading"><p className="eyebrow">Institutions with local offices</p><h2>Banks represented in the returned records</h2><p>A marketing brand can differ from the legal institution name shown below.</p></div>{data?.banks?.length ? <div className="rank-list">{data.banks.map((bank, index) => <article key={bank.cert}><span className="rank">{index + 1}</span><div><h3><Link to={bankPath(bank)}>{bank.name}</Link></h3><p>FDIC certificate #{bank.cert}</p></div><strong>{bank.branches} {bank.branches === 1 ? 'branch' : 'branches'}</strong></article>)}</div> : !error && <div className="loading-panel"/>}</section>
    <section className="section"><div className="section-heading"><p className="eyebrow">Location records</p><h2>Reported offices in {city.name}</h2></div>{data?.branches?.length ? <div className="table-wrap"><table><thead><tr><th>Institution</th><th>Office</th><th>Address</th><th>Service type</th></tr></thead><tbody>{data.branches.slice(0, 100).map((branch) => <tr key={branch.id || `${branch.cert}-${branch.address}`}><td><Link to={bankPath({ cert: branch.cert, name: branch.bankName })}>{branch.bankName}</Link></td><td>{branch.officeName || 'Office name not reported'}</td><td>{[branch.address, branch.city, branch.stateCode, branch.zip].filter(Boolean).join(', ')}</td><td>{branch.serviceType || 'Not reported'}</td></tr>)}</tbody></table></div> : !error && <div className="panel empty-inline"><p>No branch rows were returned. The directory may be temporarily unavailable or the city name may be represented differently in the source data.</p></div>}</section>
    <Faq items={[{ q: `How many bank branches are in ${city.name}?`, a: `The page displays the total returned by the current FDIC location query. It is a source-data count, not a guarantee that every listed office is open today.` }, { q: 'Does more branches mean a bank is better?', a: 'No. Branch footprint is one service-access factor. It does not measure pricing, customer service, product suitability or institutional safety.' }, { q: 'Why do multiple brands point to one certificate number?', a: 'The FDIC certificate identifies the legal insured institution. Consumer brands, divisions and acquired names can sit under that legal entity.' }]}/></div>
  </>;
}
