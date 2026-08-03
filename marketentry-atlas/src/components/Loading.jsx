export default function Loading({ label = 'Loading data' }) {
  return <div className="loading-card" role="status"><span className="spinner" />{label}…</div>;
}
