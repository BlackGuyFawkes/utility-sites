export default function StatusBanner({ source = 'mock' }) {
  if (source === 'live') return <div className="status-banner live"><strong>Official live data</strong><span>Retrieved through the College Scorecard API.</span></div>;
  return <div className="status-banner demo"><strong>Demo data</strong><span>The API key is not configured, so realistic sample records are shown.</span></div>;
}
