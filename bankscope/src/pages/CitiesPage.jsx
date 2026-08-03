import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import Faq from '../components/Faq';
import { cities, cityPath } from '../lib/catalog';

export default function CitiesPage() { return <>
  <Seo title="Bank Branches by City" description="Browse FDIC-reported bank branch locations in major U.S. cities and see which legal institutions operate each office." path="/cities"/>
  <div className="container"><Breadcrumbs items={[{ label: 'Branch cities' }]}/><header className="page-header"><p className="eyebrow">FDIC location directory</p><h1>Bank branches by city</h1><p>Choose a city to group reported physical branch records by legal institution and FDIC certificate number.</p></header><div className="directory-grid large-directory">{cities.map((city) => <Link className="directory-card" key={`${city.stateCode}-${city.slug}`} to={cityPath(city)}><span className="state-code">{city.stateCode}</span><strong>{city.name}</strong><span>View branch records →</span></Link>)}</div><Faq items={[{ q: 'Does the branch directory show ATMs?', a: 'The locations endpoint classifies offices using FDIC service-type fields. The page focuses on returned institution location records and does not promise a complete ATM directory.' }, { q: 'Can a branch list change?', a: 'Yes. Banks open, close, relocate and reclassify offices. Always confirm a location on the bank’s official website before visiting.' }, { q: 'Why is a digital bank not listed in a city?', a: 'Some insured institutions operate without a traditional local branch network. Their institution profile can still appear in the bank directory.' }]}/></div>
  </>; }
