export const slugify = (value = '') => value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const number = (value) => value === null || value === undefined ? 'Not reported' : new Intl.NumberFormat('en-US').format(value);
export const percent = (value, digits = 0) => value === null || value === undefined ? 'Not reported' : new Intl.NumberFormat('en-US',{style:'percent',maximumFractionDigits:digits}).format(value);
export const date = (value) => value ? new Intl.DateTimeFormat('en-US',{year:'numeric',month:'short',day:'numeric'}).format(new Date(`${value}T12:00:00Z`)) : 'Not reported';
export const titleCase = (value = '') => value.replace(/\b\w/g, (c) => c.toUpperCase());
export const change = (current, previous) => !previous ? null : (current - previous) / previous;
export const truncate = (value = '', length = 260) => value.length > length ? `${value.slice(0,length).trim()}…` : value;
