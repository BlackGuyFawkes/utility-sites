export default function MetricCard({ label, value, note, icon: Icon }) {
  return <article className="metric-card"><div className="metric-card-heading"><div><span>{label}</span><strong>{value ?? 'Not listed'}</strong></div>{Icon && <Icon size={23} />}</div>{note && <p>{note}</p>}</article>;
}
