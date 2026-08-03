import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import { states, statePath } from '../lib/catalog';

export default function StatesPage() { return <>
  <Seo title="FEMA Disaster History by State" description="Browse state-level FEMA disaster declaration histories, common incident types, recent declarations and designated-area records." path="/states"/>
  <div className="container"><Breadcrumbs items={[{ label: 'States' }]}/><header className="page-header"><p className="eyebrow">Geographic directory</p><h1>Disaster declarations by state</h1><p>Choose a state or the District of Columbia to review unique federal declarations, incident classifications and recent affected areas.</p></header><div className="directory-grid large-directory">{states.map((state) => <Link className="directory-card compact-card" key={state.code} to={statePath(state)}><strong>{state.name}</strong><span className="state-code">{state.code}</span></Link>)}</div></div>
</>; }
