import { PREVIEW_RECALLS } from '../data/seedRecalls';

const API_PATH = '/api/openfda';

async function request(params, fallbackFactory) {
  const url = new URL(API_PATH, window.location.origin);
  Object.entries(params).forEach(([name, value]) => {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(name, value);
  });
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 14000);
    const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: controller.signal });
    clearTimeout(timeout);
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      const error = new Error(body.error || `Request failed with ${response.status}`);
      error.status = response.status;
      throw error;
    }
    return response.json();
  } catch (error) {
    if (fallbackFactory) return fallbackFactory(error);
    throw error;
  }
}

function previewList(error, filters = {}) {
  let items = [...PREVIEW_RECALLS];
  const q = String(filters.q || '').toLowerCase();
  if (q) items = items.filter((item) => [item.recallNumber, item.productDescription, item.manufacturer, item.productCode].some((value) => String(value || '').toLowerCase().includes(q)));
  if (filters.manufacturer) items = items.filter((item) => item.manufacturer.toLowerCase().includes(String(filters.manufacturer).toLowerCase()));
  if (filters.productCode) items = items.filter((item) => item.productCode === filters.productCode);
  if (filters.class) items = items.filter((item) => String(item.deviceClass) === String(filters.class));
  if (filters.status) items = items.filter((item) => item.status.toLowerCase() === String(filters.status).toLowerCase());
  if (filters.year) items = items.filter((item) => String(item.posted || '').startsWith(String(filters.year)));
  return {
    preview: true,
    error: error?.message || 'Live openFDA data is unavailable.',
    source: 'Fictional preview data',
    sourceUrl: null,
    meta: { results: { total: items.length, skip: 0, limit: items.length } },
    items,
  };
}

export function fetchRecalls(filters = {}) {
  return request({ action: 'recalls', ...filters }, (error) => previewList(error, filters));
}

export function searchRecalls(q, filters = {}) {
  return request({ action: 'search', q, ...filters }, (error) => previewList(error, { q, ...filters }));
}

export function fetchRecallDetail(recallNumber) {
  return request({ action: 'detail', recallNumber }, (error) => {
    const record = PREVIEW_RECALLS.find((item) => item.recallNumber === recallNumber);
    if (!record) throw error;
    return { preview: true, error: error?.message, source: 'Fictional preview data', sourceUrl: null, records: [record], enforcement: [] };
  });
}

export function fetchManufacturer(name, filters = {}) {
  return request({ action: 'manufacturer', manufacturer: name, ...filters }, (error) => previewList(error, { manufacturer: name, ...filters }));
}

export function fetchProductCode(productCode, filters = {}) {
  return request({ action: 'product-code', productCode, ...filters }, (error) => ({ ...previewList(error, { productCode, ...filters }), classification: [], classificationSourceUrl: null }));
}

export function fetchClassification(productCode) {
  return request({ action: 'classification', productCode }, () => ({ preview: true, source: 'Fictional preview data', sourceUrl: null, items: [] }));
}

export function fetchCounts(field) {
  return request({ action: 'counts', field }, () => ({ preview: true, source: 'Fictional preview data', sourceUrl: null, items: [] }));
}
