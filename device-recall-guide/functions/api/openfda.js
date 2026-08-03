const ENDPOINTS = {
  recall: 'https://api.fda.gov/device/recall.json',
  enforcement: 'https://api.fda.gov/device/enforcement.json',
  classification: 'https://api.fda.gov/device/classification.json',
};

function json(data, status = 200, cacheSeconds = 1800) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': status === 200
        ? `public, max-age=120, s-maxage=${cacheSeconds}, stale-while-revalidate=86400`
        : 'no-store',
      'x-content-type-options': 'nosniff',
    },
  });
}

function asText(value, max = 160) {
  return String(value || '').trim().slice(0, max);
}

function escapeTerm(value) {
  return asText(value, 120)
    .replace(/[+\-=&|><!(){}\[\]^"~*?:\\/]/g, '\\$&')
    .replace(/\s+/g, '+');
}

function exact(field, value) {
  const term = escapeTerm(value);
  return term ? `${field}.exact:"${term}"` : '';
}

function simple(field, value) {
  const term = escapeTerm(value);
  return term ? `${field}:"${term}"` : '';
}

function dateRange(field, year) {
  if (!/^20\d{2}$/.test(String(year || ''))) return '';
  return `${field}:[${year}0101+TO+${year}1231]`;
}

function normalizeDate(value) {
  const raw = String(value || '');
  if (!/^\d{8}$/.test(raw)) return raw || null;
  return `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`;
}

function first(value) {
  return Array.isArray(value) ? value[0] : value;
}

function mapRecall(record = {}) {
  const open = record.openfda || {};
  const manufacturer = record.recalling_firm
    || record.manufacturer_d_name
    || first(open.manufacturer_name)
    || null;
  return {
    recallNumber: record.recall_number || record.product_res_number || record.res_event_number || null,
    eventId: record.event_id || record.res_event_number || null,
    productCode: record.product_code || first(open.product_code) || null,
    productDescription: record.product_description || record.product_description_new || null,
    manufacturer,
    reason: record.reason_for_recall || null,
    action: record.action || null,
    rootCause: record.root_cause_description || null,
    status: record.recall_status || record.status || null,
    deviceClass: record.device_class || record.classification || first(open.device_class) || null,
    initiated: normalizeDate(record.event_date_initiated || record.recall_initiation_date),
    posted: normalizeDate(record.event_date_posted || record.report_date),
    terminated: normalizeDate(record.event_date_terminated || record.termination_date),
    quantity: record.product_quantity || null,
    codeInfo: record.code_info || null,
    distribution: record.distribution_pattern || null,
    city: record.manufacturer_d_city || record.city || null,
    state: record.manufacturer_d_state || record.state || null,
    country: record.manufacturer_d_country || record.country || null,
    raw: record,
  };
}

function mapEnforcement(record = {}) {
  return {
    recallNumber: record.recall_number || null,
    classification: record.classification || null,
    status: record.status || null,
    voluntaryMandated: record.voluntary_mandated || null,
    reportDate: normalizeDate(record.report_date),
    initiationDate: normalizeDate(record.recall_initiation_date),
    terminationDate: normalizeDate(record.termination_date),
    centerClassificationDate: normalizeDate(record.center_classification_date),
    reason: record.reason_for_recall || null,
    productDescription: record.product_description || null,
    manufacturer: record.recalling_firm || null,
    distribution: record.distribution_pattern || null,
    codeInfo: record.code_info || null,
    quantity: record.product_quantity || null,
    raw: record,
  };
}

function mapClassification(record = {}) {
  return {
    productCode: record.product_code || null,
    deviceName: record.device_name || null,
    deviceClass: record.device_class || null,
    medicalSpecialty: record.medical_specialty || null,
    regulationNumber: record.regulation_number || null,
    definition: record.definition || null,
    reviewCode: record.review_code || null,
    implantFlag: record.implant_flag || null,
    lifeSustainSupportFlag: record.life_sustain_support_flag || null,
    submissionTypeId: record.submission_type_id || null,
    raw: record,
  };
}

function buildUrl(endpoint, params, key) {
  const url = new URL(endpoint);
  Object.entries(params).forEach(([name, value]) => {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(name, String(value));
  });
  if (key) url.searchParams.set('api_key', key);
  return url;
}

async function openFdaFetch(endpoint, params, key, cacheSeconds = 1800) {
  const url = buildUrl(endpoint, params, key);
  const cacheKeyUrl = new URL(url);
  cacheKeyUrl.searchParams.delete('api_key');
  const cacheRequest = new Request(cacheKeyUrl.toString(), { headers: { Accept: 'application/json' } });
  const cache = caches.default;
  const cached = await cache.match(cacheRequest);
  if (cached) return cached.clone();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  let response;
  try {
    response = await fetch(url.toString(), {
      signal: controller.signal,
      headers: { Accept: 'application/json', 'User-Agent': 'DeviceRecall-Guide/1.0' },
    });
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    const detail = (await response.text()).slice(0, 500);
    const error = new Error(`openFDA returned ${response.status}${detail ? `: ${detail}` : ''}`);
    error.status = response.status;
    throw error;
  }

  const body = await response.json();
  const stored = new Response(JSON.stringify(body), {
    headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${cacheSeconds}` },
  });
  await cache.put(cacheRequest, stored.clone());
  return stored;
}

async function getBody(endpoint, params, key, cacheSeconds) {
  const response = await openFdaFetch(endpoint, params, key, cacheSeconds);
  return response.json();
}

function getPaging(url) {
  const limit = Math.min(Math.max(Number(url.searchParams.get('limit') || 20), 1), 100);
  const skip = Math.min(Math.max(Number(url.searchParams.get('skip') || 0), 0), 25000);
  return { limit, skip };
}

function recallSearch(url) {
  const terms = [];
  const q = asText(url.searchParams.get('q'), 100);
  const manufacturer = asText(url.searchParams.get('manufacturer'), 120);
  const productCode = asText(url.searchParams.get('productCode'), 10).toUpperCase();
  const specialty = asText(url.searchParams.get('specialty'), 10).toUpperCase();
  const status = asText(url.searchParams.get('status'), 40);
  const deviceClass = asText(url.searchParams.get('class'), 8).toUpperCase();
  const year = asText(url.searchParams.get('year'), 4);

  if (q) {
    const term = escapeTerm(q);
    terms.push(`(product_res_number:"${term}"+OR+res_event_number:"${term}"+OR+product_description:"${term}"+OR+recalling_firm:"${term}"+OR+product_code:"${term}")`);
  }
  if (manufacturer) terms.push(simple('recalling_firm', manufacturer));
  if (productCode) terms.push(exact('product_code', productCode));
  if (specialty) terms.push(exact('openfda.medical_specialty_description', specialty));
  if (status) terms.push(exact('recall_status', status));
  if (deviceClass) terms.push(exact('openfda.device_class', deviceClass));
  if (year) terms.push(dateRange('event_date_posted', year));
  return terms.filter(Boolean).join('+AND+');
}

async function listRecalls(url, key) {
  const { limit, skip } = getPaging(url);
  const search = recallSearch(url);
  const body = await getBody(ENDPOINTS.recall, { search, limit, skip }, key, 900);
  return {
    preview: false,
    source: 'openFDA Device Recall API',
    sourceUrl: buildUrl(ENDPOINTS.recall, { search, limit, skip }).toString(),
    meta: body.meta,
    items: (body.results || []).map(mapRecall),
  };
}

async function recallDetail(url, key) {
  const recallNumber = asText(url.searchParams.get('recallNumber'), 80);
  if (!recallNumber) throw Object.assign(new Error('recallNumber is required.'), { status: 400 });
  const recallSearchTerm = exact('product_res_number', recallNumber);
  const enforcementSearchTerm = exact('recall_number', recallNumber);
  const [recallBody, enforcementBody] = await Promise.all([
    getBody(ENDPOINTS.recall, { search: recallSearchTerm, limit: 100 }, key, 3600),
    getBody(ENDPOINTS.enforcement, { search: enforcementSearchTerm, limit: 10 }, key, 3600).catch(() => ({ results: [] })),
  ]);
  const records = (recallBody.results || []).map(mapRecall);
  if (!records.length) throw Object.assign(new Error('No matching device recall was found.'), { status: 404 });
  return {
    preview: false,
    source: 'openFDA Device Recall and Enforcement APIs',
    sourceUrl: buildUrl(ENDPOINTS.recall, { search: recallSearchTerm, limit: 100 }).toString(),
    records,
    enforcement: (enforcementBody.results || []).map(mapEnforcement),
  };
}

async function classification(url, key) {
  const productCode = asText(url.searchParams.get('productCode'), 10).toUpperCase();
  if (!/^[A-Z0-9]{2,5}$/.test(productCode)) {
    throw Object.assign(new Error('A valid productCode is required.'), { status: 400 });
  }
  const body = await getBody(ENDPOINTS.classification, {
    search: exact('product_code', productCode),
    limit: 10,
  }, key, 86400);
  return {
    preview: false,
    source: 'openFDA Device Classification API',
    sourceUrl: buildUrl(ENDPOINTS.classification, { search: exact('product_code', productCode), limit: 10 }).toString(),
    items: (body.results || []).map(mapClassification),
  };
}

async function productCode(url, key) {
  const productCodeValue = asText(url.searchParams.get('productCode'), 10).toUpperCase();
  if (!/^[A-Z0-9]{2,5}$/.test(productCodeValue)) {
    throw Object.assign(new Error('A valid productCode is required.'), { status: 400 });
  }
  const cloned = new URL(url);
  cloned.searchParams.set('productCode', productCodeValue);
  const [classData, recalls] = await Promise.all([
    classification(cloned, key).catch(() => ({ items: [], sourceUrl: null })),
    listRecalls(cloned, key),
  ]);
  return { ...recalls, classification: classData.items, classificationSourceUrl: classData.sourceUrl };
}

async function manufacturer(url, key) {
  const name = asText(url.searchParams.get('manufacturer'), 120);
  if (name.length < 2) throw Object.assign(new Error('manufacturer must contain at least two characters.'), { status: 400 });
  const cloned = new URL(url);
  cloned.searchParams.set('manufacturer', name);
  return listRecalls(cloned, key);
}

async function counts(url, key) {
  const field = asText(url.searchParams.get('field'), 70);
  const allowed = new Set([
    'recalling_firm.exact',
    'product_code.exact',
    'openfda.device_class.exact',
    'recall_status.exact',
    'root_cause_description.exact',
    'event_date_posted',
  ]);
  if (!allowed.has(field)) throw Object.assign(new Error('Unsupported count field.'), { status: 400 });
  const body = await getBody(ENDPOINTS.recall, { count: field }, key, 3600);
  return {
    preview: false,
    source: 'openFDA Device Recall API',
    sourceUrl: buildUrl(ENDPOINTS.recall, { count: field }).toString(),
    items: (body.results || []).slice(0, 1000),
  };
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const action = asText(url.searchParams.get('action') || 'recalls', 40);
  const key = env.OPENFDA_API_KEY || '';

  try {
    let payload;
    if (action === 'recalls' || action === 'search') payload = await listRecalls(url, key);
    else if (action === 'detail') payload = await recallDetail(url, key);
    else if (action === 'classification') payload = await classification(url, key);
    else if (action === 'product-code') payload = await productCode(url, key);
    else if (action === 'manufacturer') payload = await manufacturer(url, key);
    else if (action === 'counts') payload = await counts(url, key);
    else return json({ error: 'Unknown action.', code: 'NOT_FOUND' }, 404, 0);
    return json(payload);
  } catch (error) {
    if (error?.status === 404) return json({ error: error.message, code: 'NOT_FOUND' }, 404, 0);
    if (error?.status === 400) return json({ error: error.message, code: 'INVALID_QUERY' }, 400, 0);
    if (error?.status === 429) return json({ error: 'openFDA rate limit reached. Try again shortly.', code: 'RATE_LIMIT' }, 429, 0);
    const message = error?.name === 'AbortError' ? 'The openFDA request timed out.' : (error?.message || 'openFDA request failed.');
    return json({ error: message, code: 'UPSTREAM_ERROR' }, 502, 0);
  }
}

export function onRequestOptions() {
  return new Response(null, { status: 204, headers: { Allow: 'GET, OPTIONS' } });
}
