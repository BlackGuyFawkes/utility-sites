export default function HazardBars({ rows = [], label = 'Declarations' }) {
  const clean = rows.filter((row) => Number(row.count) > 0).slice(0, 10);
  const max = Math.max(1, ...clean.map((row) => Number(row.count)));
  if (!clean.length) return <div className="chart-empty">Not enough records to summarize incident types.</div>;
  return <div className="hazard-bars" role="img" aria-label={`${label} by incident type`}>{clean.map((row) => <div className="hazard-bar" key={row.name}><div><span>{row.name}</span><strong>{Number(row.count).toLocaleString()}</strong></div><i style={{ '--bar-width': `${Math.max(4, Number(row.count) / max * 100)}%` }}/></div>)}</div>;
}
