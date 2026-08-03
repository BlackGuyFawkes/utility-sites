import { ArrowDownRight, ArrowRight, ArrowUpRight, Minus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { calculateChange, formatMetricValue } from '../lib/format';

export default function MetricCard({ metric, series = [], companyPath }) {
  const latest = series.at(-1);
  const change = calculateChange(series);
  const ChangeIcon = change > 0 ? ArrowUpRight : change < 0 ? ArrowDownRight : Minus;
  return (
    <article className="metric-card">
      <div className="metric-card-heading">
        <div>
          <span>{metric.label}</span>
          <strong>{latest ? formatMetricValue(latest.value, metric.format) : 'Not available'}</strong>
        </div>
        {change !== null && (
          <span className="change-pill"><ChangeIcon size={15} />{Math.abs(change).toFixed(1)}%</span>
        )}
      </div>
      <p>{latest ? `Fiscal ${latest.fy}, filed ${latest.filed || 'date unavailable'}.` : metric.description}</p>
      <Link to={`${companyPath}/metric/${metric.key}`}>View history <ArrowRight size={15} /></Link>
    </article>
  );
}
