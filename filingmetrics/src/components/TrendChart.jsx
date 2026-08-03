import { formatMetricValue } from '../lib/format';

export default function TrendChart({ series = [], format = 'currency', label }) {
  const points = series.filter((item) => Number.isFinite(Number(item.value))).slice(-8);
  if (points.length < 2) {
    return <div className="empty-chart">Not enough annual observations to draw a trend.</div>;
  }

  const values = points.map((item) => Number(item.value));
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const width = 720;
  const height = 250;
  const padding = 28;
  const coordinates = points.map((item, index) => {
    const x = padding + (index / (points.length - 1)) * (width - padding * 2);
    const y = height - padding - ((Number(item.value) - min) / span) * (height - padding * 2);
    return { ...item, x, y };
  });
  const polyline = coordinates.map((point) => `${point.x},${point.y}`).join(' ');

  return (
    <div className="chart-wrap">
      <svg className="trend-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${label} annual trend chart`}>
        <title>{label} annual trend</title>
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} className="chart-axis" />
        <polyline points={polyline} fill="none" className="chart-line" />
        {coordinates.map((point) => (
          <g key={`${point.fy}-${point.value}`}>
            <circle cx={point.x} cy={point.y} r="5" className="chart-point">
              <title>{point.fy}: {formatMetricValue(point.value, format, false)}</title>
            </circle>
            <text x={point.x} y={height - 8} textAnchor="middle" className="chart-label">{point.fy}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}
