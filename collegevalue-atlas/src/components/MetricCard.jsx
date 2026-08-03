export default function MetricCard({ label, value, note, tone = 'default' }) {
  return <div className={`metric-card tone-${tone}`}><span>{label}</span><strong>{value}</strong>{note && <small>{note}</small>}</div>;
}
