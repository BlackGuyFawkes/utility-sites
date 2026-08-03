import { Link } from 'react-router-dom';
import { collegePath, currency, percent, number } from '../lib/format';
import { ArrowIcon, LocationIcon } from './Icons';

export default function CollegeCard({ college }) {
  return (
    <article className="college-card">
      <div className="college-card-top">
        <span className="score-badge" aria-label={`Value score ${college.valueScore} out of 100`}>{college.valueScore}</span>
        <div><h3><Link to={collegePath(college)}>{college.name}</Link></h3><p className="location"><LocationIcon/>{college.city}, {college.state}</p></div>
      </div>
      <div className="card-metrics">
        <div><span>Net price</span><strong>{currency(college.netPrice)}</strong></div>
        <div><span>Graduation</span><strong>{percent(college.graduationRate)}</strong></div>
        <div><span>Median earnings</span><strong>{currency(college.medianEarnings)}</strong></div>
        <div><span>Students</span><strong>{number(college.studentSize)}</strong></div>
      </div>
      <div className="college-card-footer"><span>{college.ownership}</span><Link to={collegePath(college)} className="text-link">View profile <ArrowIcon/></Link></div>
    </article>
  );
}
