import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import { colleges } from '../lib/catalog';

const stateNames = { AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',CO:'Colorado',CT:'Connecticut',DE:'Delaware',FL:'Florida',GA:'Georgia',HI:'Hawaii',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NY:'New York',NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',RI:'Rhode Island',SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming',DC:'District of Columbia' };
export { stateNames };
export default function StatesPage() {
  const counts = colleges.reduce((map, college) => ({...map,[college.state]:(map[college.state]||0)+1}),{});
  return <main className="container content-section"><Seo title="Colleges by State" description="Browse U.S. college cost, completion, debt and earnings profiles by state." path="/states"/><Breadcrumbs items={[{label:'States'}]}/><div className="page-heading"><p className="eyebrow">Geographic directory</p><h1>Browse colleges by state</h1><p>State pages support live College Scorecard results after the server-side API key is configured. Demo counts show records bundled with this project.</p></div><div className="state-grid">{Object.entries(stateNames).map(([code,name]) => <Link key={code} to={`/state/${code.toLowerCase()}`}><strong>{name}</strong><span>{counts[code] ? `${counts[code]} demo profile${counts[code] > 1 ? 's' : ''}` : 'Live API directory'}</span></Link>)}</div></main>;
}
