import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import Faq from '../components/Faq';
import { states, statePath } from '../lib/catalog';

export default function StatesPage() { return <>
  <Seo title="Banks by State" description="Browse active FDIC-insured institutions by headquarters state and compare public bank data within each state." path="/states"/>
  <div className="container"><Breadcrumbs items={[{ label: 'States' }]}/><header className="page-header"><p className="eyebrow">Geographic bank directory</p><h1>Banks by state</h1><p>Choose a state to see institutions headquartered there, sorted by the latest reported assets available through BankFind.</p></header><div className="directory-grid large-directory">{states.map((state) => <Link className="directory-card" key={state.code} to={statePath(state)}><span className="state-code">{state.code}</span><strong>{state.name}</strong><span>View bank profiles →</span></Link>)}</div><Faq items={[{ q: 'Does a state page show every branch located in that state?', a: 'No. State bank pages group institutions by headquarters state. Use the city and branch directories to explore physical offices located in a place.' }, { q: 'Can a bank operate in states other than its headquarters state?', a: 'Yes. Large and regional institutions can maintain branches across many states. The bank profile includes available branch records.' }]}/></div>
  </>; }
