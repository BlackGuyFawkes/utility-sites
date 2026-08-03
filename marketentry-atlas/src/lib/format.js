export function slugify(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 90);
}

export function formatNumber(value, compact = false) {
  if (!Number.isFinite(Number(value))) return 'Not available';
  return new Intl.NumberFormat('en-US', {
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 1 : 0,
  }).format(Number(value));
}

export function formatCurrency(value, compact = false) {
  if (!Number.isFinite(Number(value))) return 'Not available';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 1 : 0,
  }).format(Number(value));
}

export function formatPercent(value, digits = 1) {
  if (!Number.isFinite(Number(value))) return 'Not available';
  return `${Number(value).toFixed(digits)}%`;
}

export function safeDivide(numerator, denominator, multiplier = 1) {
  const n = Number(numerator);
  const d = Number(denominator);
  if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) return null;
  return (n / d) * multiplier;
}

export function titleCase(value = '') {
  return String(value).replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function marketPath(market) {
  return `/market/${market.type}/${market.stateFips}/${market.geoCode}/${market.slug}`;
}

export function industryPath(industry) {
  return `/industry/${industry.naics}/${industry.slug}`;
}

export function marketIndustryPath(market, industry) {
  return `${marketPath(market)}/industry/${industry.naics}/${industry.slug}`;
}
