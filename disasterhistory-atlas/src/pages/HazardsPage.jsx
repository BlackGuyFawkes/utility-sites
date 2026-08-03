import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import { AlertIcon } from '../components/Icons';
import { hazards, hazardPath } from '../lib/catalog';

export default function HazardsPage() { return <>
  <Seo title="FEMA Disaster Declarations by Hazard Type" description="Browse FEMA disaster declaration histories for floods, hurricanes, severe storms, fires, tornadoes, winter weather and other incident types." path="/hazards"/>
  <div className="container"><Breadcrumbs items={[{ label: 'Hazards' }]}/><header className="page-header"><p className="eyebrow">Incident directory</p><h1>Disaster declarations by hazard type</h1><p>Incident types are classifications from the source records. A label can be broad, and related impacts may be classified differently across declarations.</p></header><div className="hazard-directory">{hazards.map((hazard) => <Link className="hazard-directory-card" to={hazardPath(hazard)} key={hazard.slug}><AlertIcon/><div><h2>{hazard.name}</h2><p>{hazard.description}</p><span>Explore declarations →</span></div></Link>)}</div></div>
</>; }
