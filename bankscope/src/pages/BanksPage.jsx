import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import SearchBox from '../components/SearchBox';
import BankCard from '../components/BankCard';
import StatusBanner from '../components/StatusBanner';
import Faq from '../components/Faq';
import { api } from '../lib/api';
import { states, statePath } from '../lib/catalog';

export default function BanksPage() {
  const [banks, setBanks] = useState([]); const [total, setTotal] = useState(null); const [error, setError] = useState('');
  useEffect(() => { api.searchBanks({ limit: 24, sort: 'ASSET' }).then((data) => { setBanks(data.banks || []); setTotal(data.total); }).catch((e) => setError(e.message)); }, []);
  return <>
    <Seo title="U.S. Bank Directory" description="Search and browse FDIC-insured institutions by name, certificate number, state, reported assets, deposits and branch count." path="/banks"/>
    <div className="container"><Breadcrumbs items={[{ label: 'Bank directory' }]}/><header className="page-header"><p className="eyebrow">FDIC institution directory</p><h1>U.S. bank profiles</h1><p>Find the legal institution behind a bank brand and review the public data associated with its FDIC certificate number.</p><SearchBox compact/></header>
    {error && <StatusBanner mode="error" message={error}/>}<div className="section-heading split"><div><h2>Largest active institutions</h2><p>{total ? `${total.toLocaleString()} active institutions matched the current FDIC query. ` : ''}The first page is sorted by reported assets.</p></div><Link className="button secondary" to="/search">Advanced search</Link></div><div className="card-grid three">{banks.map((bank) => <BankCard bank={bank} key={bank.cert}/>)}</div>{!banks.length && !error && <div className="loading-grid"><span/><span/><span/></div>}
    <section className="section"><div className="section-heading"><p className="eyebrow">Local directories</p><h2>Browse by headquarters state</h2></div><div className="directory-grid states-preview">{states.map((state) => <Link className="directory-card compact-card" key={state.code} to={statePath(state)}><strong>{state.name}</strong><span>{state.code}</span></Link>)}</div></section>
    <Faq items={[{ q: 'What is an FDIC certificate number?', a: 'It is a unique identifier the FDIC assigns to an insured institution. It helps distinguish the legal bank from a marketing name, website or holding company.' }, { q: 'Does this directory include credit unions?', a: 'No. Credit unions are generally insured and tracked through the National Credit Union Administration rather than the FDIC BankFind Suite.' }, { q: 'Why is a familiar bank brand missing?', a: 'A brand can be operated by a differently named legal institution, or it may not be an FDIC-insured depository institution. Search a certificate number or check the official FDIC tool.' }]}/>
    </div>
  </>;
}
