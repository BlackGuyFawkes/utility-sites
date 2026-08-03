export function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 90);
}

export function recallPath(recall) {
  const number = encodeURIComponent(recall.recallNumber || 'unknown');
  const slug = slugify(recall.productDescription || recall.manufacturer || 'medical-device-recall');
  return `/recall/${number}/${slug || 'record'}`;
}

export function manufacturerPath(name) {
  return `/manufacturer/${encodeURIComponent(name)}/${slugify(name) || 'manufacturer'}`;
}

export function productCodePath(code, name = '') {
  return `/product-code/${encodeURIComponent(String(code || '').toUpperCase())}/${slugify(name || code) || 'device'}`;
}

export function formatDate(value) {
  if (!value) return 'Not listed';
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric' }).format(date);
}

export function classLabel(value) {
  const normalized = String(value || '').replace(/class\s*/i, '').trim().toUpperCase();
  if (normalized === '1' || normalized === 'I') return 'Class I';
  if (normalized === '2' || normalized === 'II') return 'Class II';
  if (normalized === '3' || normalized === 'III') return 'Class III';
  return value ? `Class ${value}` : 'Class not listed';
}

export function shortText(value, max = 180) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  return text.length > max ? `${text.slice(0, max - 1).trim()}…` : text;
}

export function compactNumber(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return 'Not listed';
  return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(Number(value));
}
