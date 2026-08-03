import { Link } from 'react-router-dom';
import { ArrowRight } from './icons';
import { recallPath, classLabel, formatDate } from '../lib/format';

export default function RecallCard({ recall }) {
  return (
    <article className="recall-card">
      <div className="recall-card-top">
        <span className={`status-badge status-${String(recall.status || 'unknown').toLowerCase().replace(/\s+/g, '-')}`}>{recall.status || 'Status not listed'}</span>
        <span>{classLabel(recall.deviceClass)}</span>
      </div>
      <h3>{recall.productDescription || 'Medical device recall record'}</h3>
      <p className="recall-firm">{recall.manufacturer || 'Recalling firm not listed'}</p>
      <dl>
        <div><dt>Recall number</dt><dd>{recall.recallNumber || 'Not listed'}</dd></div>
        <div><dt>Posted</dt><dd>{formatDate(recall.posted)}</dd></div>
        <div><dt>Product code</dt><dd>{recall.productCode || 'Not listed'}</dd></div>
      </dl>
      {recall.preview ? <span className="preview-label">Fictional preview</span> : <Link to={recallPath(recall)}>View FDA record <ArrowRight size={16} /></Link>}
    </article>
  );
}
