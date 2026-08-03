import assert from 'node:assert/strict';

const cacheStore = new Map();
globalThis.caches = {
  default: {
    async match(request) { return cacheStore.get(request.url)?.clone() || null; },
    async put(request, response) { cacheStore.set(request.url, response.clone()); },
  },
};

const recallRecord = {
  recall_number: 'Z-0001-2026',
  res_event_number: '99999',
  product_code: 'ABC',
  product_description: 'Sample monitoring device',
  recalling_firm: 'Sample Medical Inc.',
  reason_for_recall: 'Sample reason',
  action: 'Sample action',
  root_cause_description: 'Device Design',
  recall_status: 'Ongoing',
  event_date_initiated: '20260102',
  event_date_posted: '20260115',
  product_quantity: '100 units',
  distribution_pattern: 'United States',
  openfda: { device_class: ['2'], medical_specialty_description: ['Cardiovascular'] },
};
const enforcementRecord = {
  recall_number: 'Z-0001-2026',
  classification: 'Class II',
  status: 'Ongoing',
  voluntary_mandated: 'Firm Initiated',
  report_date: '20260115',
};
const classRecord = {
  product_code: 'ABC',
  device_name: 'Sample monitor',
  device_class: '2',
  medical_specialty: 'CV',
  medical_specialty_description: 'Cardiovascular',
  regulation_number: '870.0000',
  definition: 'Sample definition',
};

const seenUrls = [];
globalThis.fetch = async (input) => {
  const url = new URL(typeof input === 'string' ? input : input.url);
  seenUrls.push(url);
  let body;
  if (url.pathname.includes('/device/enforcement')) body = { meta: { results: { total: 1 } }, results: [enforcementRecord] };
  else if (url.pathname.includes('/device/classification')) body = { meta: { results: { total: 1 } }, results: [classRecord] };
  else if (url.searchParams.has('count')) body = { meta: { results: { total: 1 } }, results: [{ term: 'Sample Medical Inc.', count: 1 }] };
  else body = { meta: { results: { total: 1, skip: 0, limit: 20 } }, results: [recallRecord] };
  return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
};

const { onRequestGet } = await import('../functions/api/openfda.js');
async function call(query) {
  const response = await onRequestGet({ request: new Request(`https://example.test/api/openfda?${query}`), env: { OPENFDA_API_KEY: 'test-key' } });
  return { status: response.status, body: await response.json() };
}

const list = await call('action=recalls&class=2&specialty=Cardiovascular&limit=20');
assert.equal(list.status, 200);
assert.equal(list.body.items[0].recallNumber, 'Z-0001-2026');
assert.equal(list.body.items[0].deviceClass, '2');
const listUrl = seenUrls.find((url) => url.pathname.includes('/device/recall'));
assert.ok(listUrl.searchParams.get('search').includes('openfda.device_class.exact'));
assert.ok(listUrl.searchParams.get('search').includes('openfda.medical_specialty_description.exact'));
assert.equal(listUrl.searchParams.get('api_key'), 'test-key');

cacheStore.clear(); seenUrls.length = 0;
const detail = await call('action=detail&recallNumber=Z-0001-2026');
assert.equal(detail.status, 200);
assert.equal(detail.body.records.length, 1);
const detailRecallUrl = seenUrls.find((url) => url.pathname.includes('/device/recall'));
const detailEnforcementUrl = seenUrls.find((url) => url.pathname.includes('/device/enforcement'));
assert.ok(detailRecallUrl.searchParams.get('search').includes('product_res_number.exact'));
assert.ok(detailEnforcementUrl.searchParams.get('search').includes('recall_number.exact'));
assert.equal(detail.body.enforcement[0].classification, 'Class II');

cacheStore.clear(); seenUrls.length = 0;
const product = await call('action=product-code&productCode=ABC');
assert.equal(product.status, 200);
assert.equal(product.body.classification[0].deviceName, 'Sample monitor');
assert.equal(product.body.items[0].productCode, 'ABC');

cacheStore.clear(); seenUrls.length = 0;
const counts = await call('action=counts&field=recalling_firm.exact');
assert.equal(counts.status, 200);
assert.equal(counts.body.items[0].count, 1);

const invalid = await call('action=classification&productCode=!');
assert.equal(invalid.status, 400);

const missing = await call('action=unknown');
assert.equal(missing.status, 404);

console.log('openFDA Function mock tests passed for list, detail, product-code, counts, invalid-query, and 404 actions.');
