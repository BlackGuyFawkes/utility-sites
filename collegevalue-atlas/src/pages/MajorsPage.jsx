import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import { majors, collegesForMajor } from '../lib/catalog';
import { ArrowIcon } from '../components/Icons';
export default function MajorsPage(){return <main className="container content-section"><Seo title="College Guides by Major" description="Explore college value guides for computer science, engineering, business, nursing and other popular majors." path="/majors"/><Breadcrumbs items={[{label:'Majors'}]}/><div className="page-heading"><p className="eyebrow">Field-of-study guides</p><h1>Explore colleges by major</h1><p>These pages connect a study-area search intent with transparent institution-level cost and outcome context. They do not claim that every displayed outcome is specific to the major.</p></div><div className="link-card-grid large">{majors.map((major)=><Link className="link-card" key={major.slug} to={`/major/${major.slug}`}><span>{collegesForMajor(major.slug).length} demo colleges</span><strong>{major.name}</strong><p>{major.description}</p><em>Open guide <ArrowIcon/></em></Link>)}</div></main>}
