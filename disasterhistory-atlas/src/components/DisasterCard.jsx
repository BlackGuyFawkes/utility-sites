import { Link } from 'react-router-dom';
import { disasterPath, stateByCode } from '../lib/catalog';
import { formatDate } from '../lib/format';

export default function DisasterCard({ disaster }) {
  const state = stateByCode(disaster.state);
  return <article className="disaster-card"><div className="disaster-card-top"><span className={`type-badge type-${String(disaster.declarationType || '').toLowerCase()}`}>{disaster.declarationType || 'FEMA'}</span><span className="disaster-number">#{disaster.disasterNumber}</span></div><h3><Link to={disasterPath(disaster)}>{disaster.title || 'FEMA disaster declaration'}</Link></h3><p>{state?.name || disaster.state || 'Location not reported'} · {disaster.incidentType || 'Incident type not reported'}</p><dl><div><dt>Declared</dt><dd>{formatDate(disaster.declarationDate)}</dd></div><div><dt>Affected area</dt><dd>{disaster.designatedArea || `${disaster.areaCount || 0} areas`}</dd></div></dl><Link className="text-link" to={disasterPath(disaster)}>View declaration history →</Link></article>;
}
