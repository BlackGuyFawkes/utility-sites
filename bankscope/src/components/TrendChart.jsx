import { formatCompactMoney } from '../lib/format';
export default function TrendChart({ rows = [], field = 'assets', label = 'Assets' }) {
  const points = rows.filter((row) => Number.isFinite(Number(row[field]))).slice().reverse();
  if (points.length < 2) return <div className="chart-empty">Not enough reported periods to draw a trend.</div>;
  const values = points.map((row) => Number(row[field])); const min = Math.min(...values); const max = Math.max(...values); const span = max - min || 1;
  const coords = values.map((value, index) => `${(index / (values.length - 1)) * 100},${92 - ((value - min) / span) * 72}`).join(' ');
  return <div className="trend-chart"><div className="chart-heading"><strong>{label} trend</strong><span>{formatCompactMoney(values[values.length - 1])} latest</span></div><svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={`${label} trend across ${points.length} reported periods`}><path d="M0 92H100" className="chart-axis"/><polyline points={coords} className="chart-line"/></svg><div className="chart-labels"><span>{points[0]?.reportDate}</span><span>{points[points.length - 1]?.reportDate}</span></div></div>;
}
