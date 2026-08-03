export const slugify = (value = '') => String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export function formatDate(value) {
  if (!value) return 'Not reported';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  return new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(date);
}
export function formatMoney(value, compact = false) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 'Not reported';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: compact ? 'compact' : 'standard', maximumFractionDigits: compact ? 1 : 0 }).format(number);
}
export function formatNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? new Intl.NumberFormat('en-US').format(number) : 'Not reported';
}
export function formatBoolean(value) { return value === true ? 'Declared' : value === false ? 'Not declared' : 'Not reported'; }
export function uniqueBy(items, key) { const seen = new Set(); return items.filter((item) => { const id = typeof key === 'function' ? key(item) : item[key]; if (seen.has(id)) return false; seen.add(id); return true; }); }
