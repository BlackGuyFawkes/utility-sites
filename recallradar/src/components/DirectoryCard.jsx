import { Link } from 'react-router-dom'; import { ArrowRight } from './icons';
export default function DirectoryCard({to,title,description,badge,icon:Icon}){return <Link className="class-card" to={to}>{Icon?<span><Icon size={30}/></span>:<span>{badge||title.slice(0,2).toUpperCase()}</span>}<h3>{title}</h3><p>{description}</p><strong>Explore records <ArrowRight size={16}/></strong></Link>}
