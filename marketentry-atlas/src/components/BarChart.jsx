import { formatNumber } from '../lib/format';

export default function BarChart({ items = [], valueKey = 'value', labelKey = 'label', title = 'Comparison chart' }) {
  const valid = items.filter((item) => Number.isFinite(Number(item[valueKey])) && Number(item[valueKey]) >= 0);
  const max = Math.max(...valid.map((item) => Number(item[valueKey])), 1);
  if (!valid.length) return <div className="empty-chart">No comparable values are available.</div>;
  return (
    <div className="bar-chart" role="img" aria-label={title}>
      {valid.map((item) => (
        <div className="bar-row" key={`${item[labelKey]}-${item[valueKey]}`}>
          <span>{item[labelKey]}</span>
          <div className="bar-track"><span style={{ width: `${Math.max(2, (Number(item[valueKey]) / max) * 100)}%` }} /></div>
          <strong>{formatNumber(item[valueKey], true)}</strong>
        </div>
      ))}
    </div>
  );
}
