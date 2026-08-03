import { Link } from 'react-router-dom';
import { ChevronRight } from './icons';

export default function Breadcrumbs({ items }) {
  return <nav aria-label="Breadcrumb"><ol className="breadcrumbs">{items.map((item, index) => <li key={item.to || item.label}>{index > 0 && <ChevronRight size={14} />}{index === items.length - 1 ? <span aria-current="page">{item.label}</span> : <Link to={item.to}>{item.label}</Link>}</li>)}</ol></nav>;
}
