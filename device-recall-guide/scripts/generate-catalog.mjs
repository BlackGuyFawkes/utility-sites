import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const outputPath = path.join(ROOT, 'public', 'data', 'catalog.json');
const apiKey = process.env.OPENFDA_API_KEY || '';
const classificationPages = Math.min(Math.max(Number(process.env.CLASSIFICATION_PAGES || 3), 0), 25);
const recallPages = Math.min(Math.max(Number(process.env.RECALL_PAGES || 5), 0), 25);
const pauseMs = Math.max(Number(process.env.OPENFDA_PAUSE_MS || 150), 0);

function sleep(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }
function slugify(value) { return String(value || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90); }
function normalizeDate(value) {
  const raw = String(value || '');
  if (!/^\d{8}$/.test(raw)) return raw || null;
  return `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`;
}

async function fetchPage(endpoint, page) {
  const url = new URL(`https://api.fda.gov${endpoint}`);
  url.searchParams.set('limit', '1000');
  url.searchParams.set('skip', String(page * 1000));
  if (apiKey) url.searchParams.set('api_key', apiKey);
  const response = await fetch(url, { headers: { Accept: 'application/json', 'User-Agent': 'DeviceRecall-Guide-Catalog/1.0' } });
  if (!response.ok) {
    const text = (await response.text()).slice(0, 300);
    throw new Error(`${url.pathname} page ${page + 1} returned ${response.status}: ${text}`);
  }
  return response.json();
}

async function fetchPages(endpoint, count) {
  const records = [];
  for (let page = 0; page < count; page += 1) {
    const body = await fetchPage(endpoint, page);
    records.push(...(body.results || []));
    console.log(`Fetched ${endpoint} page ${page + 1}: ${(body.results || []).length} records`);
    if ((body.results || []).length < 1000) break;
    if (pauseMs) await sleep(pauseMs);
  }
  return records;
}

const [classifications, recalls] = await Promise.all([
  fetchPages('/device/classification.json', classificationPages),
  fetchPages('/device/recall.json', recallPages),
]);

const productMap = new Map();
for (const row of classifications) {
  const code = String(row.product_code || '').trim().toUpperCase();
  if (!code || productMap.has(code)) continue;
  productMap.set(code, {
    productCode: code,
    deviceName: row.device_name || null,
    deviceClass: row.device_class || null,
    medicalSpecialty: row.medical_specialty_description || row.medical_specialty || null,
    medicalSpecialtyCode: row.medical_specialty || null,
    regulationNumber: row.regulation_number || null,
    slug: slugify(row.device_name || code),
  });
}

const manufacturerMap = new Map();
const recallMap = new Map();
for (const row of recalls) {
  const manufacturer = String(row.recalling_firm || row.manufacturer_d_name || '').trim();
  if (manufacturer) manufacturerMap.set(manufacturer, (manufacturerMap.get(manufacturer) || 0) + 1);
  const recallNumber = String(row.recall_number || row.product_res_number || '').trim();
  if (!recallNumber || recallMap.has(recallNumber)) continue;
  recallMap.set(recallNumber, {
    recallNumber,
    productDescription: row.product_description || null,
    manufacturer: manufacturer || null,
    productCode: row.product_code || null,
    posted: normalizeDate(row.event_date_posted),
    status: row.recall_status || null,
    deviceClass: row.device_class || null,
    slug: slugify(row.product_description || manufacturer || recallNumber),
  });
}

const catalog = {
  generatedAt: new Date().toISOString(),
  source: 'openFDA Device Recall and Device Classification APIs',
  limits: { classificationPages, recallPages },
  recalls: [...recallMap.values()].sort((a, b) => String(b.posted || '').localeCompare(String(a.posted || ''))),
  manufacturers: [...manufacturerMap.entries()].map(([name, count]) => ({ name, count, slug: slugify(name) })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
  productCodes: [...productMap.values()].sort((a, b) => a.productCode.localeCompare(b.productCode)),
};

await fs.mkdir(path.dirname(outputPath), { recursive: true });
await fs.writeFile(outputPath, `${JSON.stringify(catalog, null, 2)}\n`);
console.log(`Wrote ${outputPath}`);
console.log(`${catalog.recalls.length} recall pages, ${catalog.manufacturers.length} manufacturer pages, ${catalog.productCodes.length} product-code pages.`);
