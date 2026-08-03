export default function MetricCard({ label, value, detail, icon: Icon }) {
  return (
    <article className="metric-card">
      <div className="metric-card-heading">
        <div><span>{label}</span><strong>{value}</strong></div>
        {Icon && <Icon size={21} aria-hidden="true" />}
      </div>
      {detail && <p>{detail}</p>}
    </article>
  );
}
