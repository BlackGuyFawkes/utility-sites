export function slugify(value = '') {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 90);
}

export function padCik(value = '') {
  return String(value).replace(/\D/g, '').padStart(10, '0');
}

export function formatCurrency(value, compact = true) {
  if (!Number.isFinite(Number(value))) return 'Not available';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 1 : 0,
  }).format(Number(value));
}

export function formatNumber(value, compact = true) {
  if (!Number.isFinite(Number(value))) return 'Not available';
  return new Intl.NumberFormat('en-US', {
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 1 : 0,
  }).format(Number(value));
}

export function formatMetricValue(value, format = 'currency', compact = true) {
  return format === 'number' ? formatNumber(value, compact) : formatCurrency(value, compact);
}

export function formatDate(value) {
  if (!value) return 'Not available';
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function calculateChange(series = []) {
  const valid = series.filter((item) => Number.isFinite(Number(item.value)));
  if (valid.length < 2) return null;
  const current = Number(valid.at(-1).value);
  const previous = Number(valid.at(-2).value);
  if (previous === 0) return null;
  return ((current - previous) / Math.abs(previous)) * 100;
}

export function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}
