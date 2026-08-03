const DEFAULT_BASE = 'https://www.saferproducts.gov/RestWebServices/Recall';
const CATEGORY_TERMS = {
  appliances: ['appliance', 'refrigerator', 'washer'],
  furniture: ['dresser', 'furniture', 'chair'],
  'electronics-batteries': ['battery', 'charger', 'power bank'],
  'children-baby': ['toddler', 'infant', 'baby'],
  toys: ['toy', 'game', 'doll'],
  'kitchen-dining': ['grill', 'cookware', 'cup'],
  'home-garden': ['garden', 'lawn', 'home'],
  'sports-outdoors': ['outdoor', 'bicycle', 'diving'],
  'tools-hardware': ['tool', 'drill', 'saw'],
  'clothing-accessories': ['clothing', 'shoe', 'jewelry'],
  'heating-cooling': ['heater', 'fan', 'air conditioner'],
  'pools-water': ['pool', 'float', 'water'],
};
const EXCLUDED_TERMS = [
  'firearm', 'handgun', 'rifle', 'shotgun', 'ammunition', 'crossbow', 'switchblade',
  'machete', 'sword', 'knife', 'cannabis', 'marijuana', 'vape', 'cigarette', 'liquor',
  'beer', 'wine', 'adult novelty', 'sex toy', 'condom',
];

function json(data, status = 200, ttl = 1800) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': status === 200
        ? `public, max-age=120, s-maxage=${ttl}, stale-while-revalidate=86400`
        : 'no-store',
      'x-content-type-options': 'nosniff',
    },
  });
}
function text(value, max = 120) { return String(value || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max); }
function array(value) { return Array.isArray(value) ? value : value ? [value] : []; }
function dateOnly(value) { return value ? String(value).slice(0, 10) : null; }
function names(list, key = 'Name') { return array(list).map((item) => text(item?.[key] ?? item, 600)).filter(Boolean); }
function products(list) {
  return array(list).map((p) => ({
    name: text(p?.Name, 350), description: text(p?.Description, 1200), model: text(p?.Model, 500),
    type: text(p?.Type, 200), categoryId: text(p?.CategoryID, 80), units: text(p?.NumberOfUnits, 200),
  })).filter((p) => p.name || p.model || p.description);
}
function images(list) {
  return array(list).map((item) => ({ url: text(item?.URL, 800), caption: text(item?.Caption, 300) }))
    .filter((item) => /^https:\/\//i.test(item.url));
}
function mapRecall(r = {}) {
  return {
    id: String(r.RecallID ?? ''), recallNumber: text(r.RecallNumber, 80), date: dateOnly(r.RecallDate),
    lastPublished: dateOnly(r.LastPublishDate), title: text(r.Title, 700), description: text(r.Description, 5000),
    url: text(r.URL, 1000), consumerContact: text(r.ConsumerContact, 2500),
    products: products(r.Products), images: images(r.Images), injuries: names(r.Injuries),
    manufacturers: names(r.Manufacturers), retailers: names(r.Retailers), importers: names(r.Importers),
    distributors: names(r.Distributors), countries: array(r.ManufacturerCountries).map((x) => text(x?.Country ?? x, 120)).filter(Boolean),
    upcs: array(r.ProductUPCs).map((x) => text(x?.UPC ?? x, 120)).filter(Boolean),
    hazards: names(r.Hazards), remedies: names(r.Remedies),
    remedyOptions: array(r.RemedyOptions).map((x) => text(x?.Option ?? x, 120)).filter(Boolean),
    inConjunctions: array(r.Inconjunctions).map((x) => text(x?.URL ?? x, 800)).filter(Boolean),
    soldAtLabel: text(r.SoldAtLabel, 400),
  };
}
function isAllowed(recall) {
  const blob = [recall.title, recall.description, ...recall.products.flatMap((p) => [p.name, p.description, p.model, p.type])].join(' ').toLowerCase();
  return !EXCLUDED_TERMS.some((term) => blob.includes(term));
}
function dedupe(items) {
  const map = new Map();
  for (const item of items) {
    const key = item.id || item.recallNumber || item.url || item.title;
    if (key && !map.has(key)) map.set(key, item);
  }
  return [...map.values()].filter(isAllowed).sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
}
function buildUrl(base, params) {
  const url = new URL(base);
  url.searchParams.set('format', 'json');
  for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
  return url;
}
async function fetchRaw(base, params, ttl = 1800) {
  const url = buildUrl(base, params);
  const cache = caches.default;
  const request = new Request(url.toString(), { headers: { Accept: 'application/json' } });
  const cached = await cache.match(request);
  if (cached) return cached.json();
  const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 14000);
  let response;
  try {
    response = await fetch(url.toString(), {
      signal: controller.signal,
      headers: { Accept: 'application/json', 'User-Agent': 'RecallRadar-Home/1.0' },
    });
  } finally { clearTimeout(timer); }
  if (!response.ok) throw Object.assign(new Error(`CPSC API returned HTTP ${response.status}`), { status: response.status });
  const body = await response.json();
  const stored = new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${ttl}` } });
  await cache.put(request, stored.clone());
  return body;
}
async function query(base, params, ttl) {
  const rows = await fetchRaw(base, params, ttl);
  return array(rows).map(mapRecall);
}
function recentRange(days = 365) {
  const end = new Date(); const start = new Date(end); start.setUTCDate(start.getUTCDate() - days);
  return { RecallDateStart: start.toISOString().slice(0, 10), RecallDateEnd: end.toISOString().slice(0, 10) };
}
function yearRange(year) {
  if (!/^(19[7-9]\d|20\d{2})$/.test(String(year || ''))) return null;
  return { RecallDateStart: `${year}-01-01`, RecallDateEnd: `${year}-12-31` };
}
async function searchEverywhere(base, q, dateParams = {}) {
  const term = text(q, 100);
  if (term.length < 2) return [];
  const fields = ['RecallTitle', 'ProductName', 'ProductModel', 'Manufacturer', 'UPC', 'RecallNumber'];
  const batches = await Promise.all(fields.map((field) => query(base, { ...dateParams, [field]: term }, 900).catch(() => [])));
  return dedupe(batches.flat());
}
async function handleList(url, base) {
  const limit = Math.min(Math.max(Number(url.searchParams.get('limit') || 24), 1), 100);
  const q = text(url.searchParams.get('q'), 100);
  const year = text(url.searchParams.get('year'), 4);
  const range = yearRange(year) || recentRange(Number(url.searchParams.get('days') || 365));
  let items;
  if (q) items = await searchEverywhere(base, q, range);
  else {
    const params = { ...range };
    const brand = text(url.searchParams.get('brand'), 100); const hazard = text(url.searchParams.get('hazard'), 100); const remedy = text(url.searchParams.get('remedy'), 100);
    if (brand) params.Manufacturer = brand;
    if (hazard) params.Hazard = hazard;
    if (remedy) params.RemedyOption = remedy;
    items = dedupe(await query(base, params, 900));
  }
  return { snapshot: false, source: 'CPSC Recall Data API', sourceUrl: 'https://www.cpsc.gov/Recalls/CPSC-Recalls-Application-Program-Interface-API-Information', total: items.length, items: items.slice(0, limit) };
}
async function handleDetail(url, base) {
  const recallId = text(url.searchParams.get('recallId'), 80);
  if (!/^[A-Za-z0-9-]{2,80}$/.test(recallId)) throw Object.assign(new Error('A valid recallId is required.'), { status: 400 });
  const numeric = /^\d+$/.test(recallId);
  const attempts = numeric ? [{ RecallID: recallId }, { RecallNumber: recallId }] : [{ RecallNumber: recallId }];
  for (const params of attempts) {
    const items = dedupe(await query(base, params, 3600));
    if (items.length) return { snapshot: false, source: 'CPSC Recall Data API', sourceUrl: items[0].url || 'https://www.cpsc.gov/Recalls', item: items[0] };
  }
  throw Object.assign(new Error('No matching CPSC recall was found.'), { status: 404 });
}
async function handleBrand(url, base) {
  const brand = text(url.searchParams.get('brand'), 100); if (brand.length < 2) throw Object.assign(new Error('brand is required.'), { status: 400 });
  const range = yearRange(text(url.searchParams.get('year'), 4)) || {};
  const batches = await Promise.all(['Manufacturer', 'RecallTitle', 'ProductName'].map((field) => query(base, { ...range, [field]: brand }, 1800).catch(() => [])));
  const items = dedupe(batches.flat());
  return { snapshot: false, source: 'CPSC Recall Data API', sourceUrl: 'https://www.cpsc.gov/Recalls', total: items.length, items: items.slice(0, 100) };
}
async function handleCategory(url, base) {
  const slug = text(url.searchParams.get('category'), 60); const terms = CATEGORY_TERMS[slug];
  if (!terms) throw Object.assign(new Error('Unknown category.'), { status: 404 });
  const range = yearRange(text(url.searchParams.get('year'), 4)) || {};
  const batches = await Promise.all(terms.map((term) => query(base, { ...range, ProductName: term }, 1800).catch(() => [])));
  const items = dedupe(batches.flat());
  return { snapshot: false, source: 'CPSC Recall Data API', sourceUrl: 'https://www.cpsc.gov/Recalls', total: items.length, items: items.slice(0, 100) };
}
async function handleHazard(url, base) {
  const hazard = text(url.searchParams.get('hazard'), 100); if (hazard.length < 2) throw Object.assign(new Error('hazard is required.'), { status: 400 });
  const range = yearRange(text(url.searchParams.get('year'), 4)) || {};
  const items = dedupe(await query(base, { ...range, Hazard: hazard }, 1800));
  return { snapshot: false, source: 'CPSC Recall Data API', sourceUrl: 'https://www.cpsc.gov/Recalls', total: items.length, items: items.slice(0, 100) };
}
async function handleRemedy(url, base) {
  const remedy = text(url.searchParams.get('remedy'), 100); if (remedy.length < 2) throw Object.assign(new Error('remedy is required.'), { status: 400 });
  const range = yearRange(text(url.searchParams.get('year'), 4)) || {};
  const items = dedupe(await query(base, { ...range, RemedyOption: remedy }, 1800));
  return { snapshot: false, source: 'CPSC Recall Data API', sourceUrl: 'https://www.cpsc.gov/Recalls', total: items.length, items: items.slice(0, 100) };
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url); const action = text(url.searchParams.get('action') || 'recalls', 30);
  const base = text(env.CPSC_API_BASE || DEFAULT_BASE, 300);
  try {
    let payload;
    if (action === 'recalls' || action === 'search') payload = await handleList(url, base);
    else if (action === 'detail') payload = await handleDetail(url, base);
    else if (action === 'brand') payload = await handleBrand(url, base);
    else if (action === 'category') payload = await handleCategory(url, base);
    else if (action === 'hazard') payload = await handleHazard(url, base);
    else if (action === 'remedy') payload = await handleRemedy(url, base);
    else return json({ error: 'Unknown action.' }, 404, 0);
    return json(payload);
  } catch (error) {
    const status = error?.status === 400 || error?.status === 404 ? error.status : error?.name === 'AbortError' ? 504 : error?.status === 429 ? 429 : 502;
    const message = status === 504 ? 'The CPSC request timed out.' : status === 429 ? 'The CPSC service is temporarily limiting requests.' : error?.message || 'CPSC data is temporarily unavailable.';
    return json({ error: message, code: status === 404 ? 'NOT_FOUND' : status === 400 ? 'INVALID_QUERY' : 'UPSTREAM_ERROR' }, status, 0);
  }
}
export function onRequestOptions(){return new Response(null,{status:204,headers:{Allow:'GET, OPTIONS'}})}
function notAllowed(){return json({error:'Method not allowed.'},405,0)}
export const onRequestPost=notAllowed; export const onRequestPut=notAllowed; export const onRequestPatch=notAllowed; export const onRequestDelete=notAllowed;
