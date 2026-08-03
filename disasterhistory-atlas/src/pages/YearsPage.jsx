import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import { years, yearPath } from '../lib/catalog';

export default function YearsPage() { return <>
  <Seo title="FEMA Disaster Declarations by Year" description="Browse annual FEMA disaster declaration archives from 1953 to the present, grouped into unique federal disaster numbers." path="/years"/>
  <div className="container"><Breadcrumbs items={[{ label: 'Years' }]}/><header className="page-header"><p className="eyebrow">Annual archive</p><h1>Disaster declarations by year</h1><p>The Disaster Declarations Summaries dataset begins with federal declaration records from 1953. Year pages use the declaration date, not the incident start date.</p></header><div className="year-grid large-year-grid">{years.map((year) => <Link key={year} to={yearPath(year)}>{year}</Link>)}</div></div>
</>; }
