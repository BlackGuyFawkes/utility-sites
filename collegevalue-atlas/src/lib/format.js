export const currency = (value) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return 'Not reported';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
};

export const number = (value) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return 'Not reported';
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value);
};

export const percent = (value) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return 'Not reported';
  return new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 }).format(value);
};

export const slugify = (value = '') => value
  .toLowerCase()
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

export const collegePath = (college) => `/college/${college.id}-${slugify(college.name)}`;

export const safeUrl = (value) => {
  if (!value) return null;
  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    return new URL(withProtocol).toString();
  } catch {
    return null;
  }
};

export const titleCase = (value = '') => value
  .replace(/-/g, ' ')
  .replace(/\b\w/g, (letter) => letter.toUpperCase());
