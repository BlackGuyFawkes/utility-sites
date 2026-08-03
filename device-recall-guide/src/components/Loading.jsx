export default function Loading({ label = 'Loading FDA data…' }) {
  return <div className="loading-card" role="status"><span className="spinner" /><span>{label}</span></div>;
}
