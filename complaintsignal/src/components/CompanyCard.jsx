import { Link } from 'react-router-dom';
import { number, percent } from '../lib/format';
import { companyPath } from '../lib/catalog';
export default function CompanyCard({ company }){return <article className="entity-card"><div><p className="eyebrow">{company.category||'Financial company'}</p><h2><Link to={companyPath(company)}>{company.name}</Link></h2><p>{company.summary||'Explore complaint volume, products, issues and response data from public CFPB records.'}</p></div><div className="entity-metrics"><span><strong>{number(company.totalComplaints)}</strong> complaints</span><span><strong>{percent(company.timelyRate)}</strong> timely</span></div><Link className="text-link" to={companyPath(company)}>View profile <span aria-hidden="true">→</span></Link></article>}
