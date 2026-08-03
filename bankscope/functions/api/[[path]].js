const API_BASE = 'https://api.fdic.gov/banks';
const INSTITUTION_FIELDS = 'NAME,CERT,STALP,STNAME,CITY,COUNTY,ZIP,ADDRESS,WEBADDR,ESTYMD,INSDATE,ACTIVE,OFFICES,ASSET,DEP,DEPDOM,NETINC,ROA,ROE,DATEUPDT,BKCLASS,REGAGNT,SPECGRPN';
const FINANCIAL_FIELDS = 'CERT,REPDTE,ASSET,DEP,DEPDOM,NETINC,ROA,ROE,LNLSNET,EQ,NIMY';
const LOCATION_FIELDS = 'NAME,CERT,UNINUM,OFFNAME,ADDRESS,CITY,STALP,ZIP,COUNTY,SERVTYPE,SERVTYPE_DESC';
const FAILURE_FIELDS = 'NAME,CERT,FIN,CITYST,FAILDATE,SAVR,RESTYPE,RESTYPE1,QBFDEP,QBFASSET,COST';
const SORT_FIELDS = new Set(['NAME', 'ASSET', 'DEP', 'OFFICES', 'ROA', 'ROE', 'DATEUPDT']);

const clamp = (value, min, max) => Math.min(max, Math.max(min, Number(value) || min));
const text = (value, max = 180) => String(value || '').trim().slice(0, max);
const digits = (value) => /^\d{1,8}$/.test(String(value || '')) ? String(value) : null;
const stateCode = (value) => /^[A-Za-z]{2}$/.test(String(value || '')) ? String(value).toUpperCase() : null;
const quote = (value) => `"${String(value).replace(/["\\]/g, ' ').trim()}"`;
const numeric = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(String(value).replace(/,/g, ''));
  return Number.isFinite(number) ? number : null;
};
const dollarsFromThousands = (value) => {
  const number = numeric(value);
  return number === null ? null : number * 1000;
};
const cleanWebsite = (value) => {
  const raw = text(value, 240);
  if (!raw) return null;
  const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try { return new URL(url).toString(); } catch { return null; }
};
const rows = (payload) => Array.isArray(payload?.data) ? payload.data.map((item) => item?.data || item).filter(Boolean) : [];
const total = (payload) => numeric(payload?.meta?.total) ?? rows(payload).length;
const json = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), {
  status,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': status === 200 ? 'public, max-age=0, s-maxage=21600, stale-while-revalidate=86400' : 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extra
  }
});

function normalizeInstitution(row = {}) {
  return {
    name: text(row.NAME) || 'Institution name not reported',
    cert: String(row.CERT ?? ''),
    active: numeric(row.ACTIVE) === 1,
    city: text(row.CITY) || null,
    county: text(row.COUNTY) || null,
    stateCode: text(row.STALP, 2) || null,
    stateName: text(row.STNAME) || null,
    zip: text(row.ZIP, 12) || null,
    address: text(row.ADDRESS, 240) || null,
    website: cleanWebsite(row.WEBADDR),
    established: text(row.ESTYMD, 12) || null,
    insuredSince: text(row.INSDATE, 12) || null,
    offices: numeric(row.OFFICES),
    assets: dollarsFromThousands(row.ASSET),
    deposits: dollarsFromThousands(row.DEP),
    domesticDeposits: dollarsFromThousands(row.DEPDOM),
    netIncome: dollarsFromThousands(row.NETINC),
    roa: numeric(row.ROA),
    roe: numeric(row.ROE),
    updated: text(row.DATEUPDT, 18) || null,
    charterClass: text(row.BKCLASS) || null,
    regulator: text(row.REGAGNT) || null,
    specialty: text(row.SPECGRPN) || null,
    source: 'live'
  };
}
function normalizeFinancial(row = {}) {
  return {
    reportDate: text(row.REPDTE, 12) || null,
    assets: dollarsFromThousands(row.ASSET),
    deposits: dollarsFromThousands(row.DEP),
    domesticDeposits: dollarsFromThousands(row.DEPDOM),
    netIncome: dollarsFromThousands(row.NETINC),
    loans: dollarsFromThousands(row.LNLSNET),
    equity: dollarsFromThousands(row.EQ),
    roa: numeric(row.ROA),
    roe: numeric(row.ROE),
    netInterestMargin: numeric(row.NIMY)
  };
}
function normalizeBranch(row = {}) {
  return {
    bankName: text(row.NAME) || 'Institution name not reported',
    cert: String(row.CERT ?? ''),
    id: String(row.UNINUM ?? ''),
    officeName: text(row.OFFNAME) || null,
    address: text(row.ADDRESS, 240) || null,
    city: text(row.CITY) || null,
    stateCode: text(row.STALP, 2) || null,
    zip: text(row.ZIP, 12) || null,
    county: text(row.COUNTY) || null,
    serviceType: text(row.SERVTYPE_DESC) || text(row.SERVTYPE) || null
  };
}
function normalizeFailure(row = {}) {
  const cityState = text(row.CITYST) || null;
  return {
    name: text(row.NAME) || 'Institution name not reported',
    cert: String(row.CERT ?? ''),
    financialInstitutionNumber: text(row.FIN) || null,
    cityState,
    failureDate: text(row.FAILDATE, 12) || null,
    acquiringInstitution: text(row.SAVR) || null,
    resolutionType: text(row.RESTYPE1) || text(row.RESTYPE) || null,
    depositsBeforeFailure: dollarsFromThousands(row.QBFDEP),
    assetsBeforeFailure: dollarsFromThousands(row.QBFASSET),
    estimatedCost: dollarsFromThousands(row.COST)
  };
}

async function upstream(endpoint, params, context, cacheSeconds = 21600) {
  const url = new URL(`${API_BASE}/${endpoint}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value) !== '') url.searchParams.set(key, String(value));
  });
  url.searchParams.set('format', 'json');
  if (context.env?.FDIC_API_KEY) url.searchParams.set('api_key', context.env.FDIC_API_KEY);

  const cache = caches.default;
  const cacheUrl = new URL(context.request.url);
  cacheUrl.pathname = '/__fdic_cache';
  cacheUrl.search = url.search;
  cacheUrl.searchParams.set('__endpoint', endpoint);
  const key = new Request(cacheUrl.toString(), { method: 'GET' });
  const cached = await cache.match(key);
  if (cached) return cached;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'BankScope/1.0 (+https://bankscopeatlas.com; hello@bankscopeatlas.com)'
      },
      signal: controller.signal
    });
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 320);
      return json({ error: response.status === 429 ? 'The FDIC service is receiving too many requests. Please retry later.' : 'The FDIC data request failed.', detail }, response.status);
    }
    const payload = await response.json();
    const output = json(payload, 200, { 'Cache-Control': `public, max-age=0, s-maxage=${cacheSeconds}, stale-while-revalidate=86400` });
    await cache.put(key, output.clone());
    return output;
  } catch (error) {
    return json({ error: error.name === 'AbortError' ? 'The FDIC request timed out.' : 'The FDIC service is temporarily unavailable.' }, 504);
  } finally { clearTimeout(timeout); }
}
async function readUpstream(endpoint, params, context, cacheSeconds) {
  const response = await upstream(endpoint, params, context, cacheSeconds);
  if (!response.ok) return { response };
  return { payload: await response.json() };
}
function filterJoin(parts) { return parts.filter(Boolean).join(' AND '); }

async function searchInstitutions(incoming, context) {
  const q = text(incoming.searchParams.get('q'), 100);
  const state = stateCode(incoming.searchParams.get('state'));
  const active = incoming.searchParams.get('active') === '0' ? null : 'ACTIVE:1';
  const limit = clamp(incoming.searchParams.get('limit') || 24, 1, 100);
  const offset = clamp(incoming.searchParams.get('offset') || 0, 0, 10000);
  const sort = SORT_FIELDS.has(incoming.searchParams.get('sort')) ? incoming.searchParams.get('sort') : 'ASSET';
  const filters = [active, state ? `STALP:${state}` : null];
  const cert = digits(q);
  if (cert) filters.push(`CERT:${cert}`);
  const result = await readUpstream('institutions', {
    filters: filterJoin(filters),
    search: cert ? '' : q,
    fields: INSTITUTION_FIELDS,
    sort_by: sort,
    sort_order: sort === 'NAME' ? 'ASC' : 'DESC',
    limit,
    offset
  }, context);
  if (result.response) return result.response;
  return json({ total: total(result.payload), banks: rows(result.payload).map(normalizeInstitution), source: 'FDIC BankFind Suite' });
}

async function bankProfile(cert, context) {
  const filter = `CERT:${cert}`;
  const [institutionResult, financialResult, branchResult, failureResult] = await Promise.all([
    readUpstream('institutions', { filters: filter, fields: INSTITUTION_FIELDS, limit: 1 }, context, 21600),
    readUpstream('financials', { filters: filter, fields: FINANCIAL_FIELDS, sort_by: 'REPDTE', sort_order: 'DESC', limit: 12 }, context, 21600),
    readUpstream('locations', { filters: filter, fields: LOCATION_FIELDS, sort_by: 'STALP', sort_order: 'ASC', limit: 100 }, context, 86400),
    readUpstream('failures', { filters: filter, fields: FAILURE_FIELDS, sort_by: 'FAILDATE', sort_order: 'DESC', limit: 1 }, context, 86400)
  ]);
  if (institutionResult.response) return institutionResult.response;
  const institutionRow = rows(institutionResult.payload)[0];
  if (!institutionRow) return json({ error: 'No FDIC institution was found for that certificate number.' }, 404);
  const financials = financialResult.response ? [] : rows(financialResult.payload).map(normalizeFinancial);
  const branches = branchResult.response ? [] : rows(branchResult.payload).map(normalizeBranch);
  const failure = failureResult.response ? null : rows(failureResult.payload).map(normalizeFailure)[0] || null;
  return json({ bank: normalizeInstitution(institutionRow), financials, branches, failure, partial: Boolean(financialResult.response || branchResult.response || failureResult.response), source: 'FDIC BankFind Suite' });
}

async function stateProfile(code, incoming, context) {
  const limit = clamp(incoming.searchParams.get('limit') || 50, 1, 100);
  const offset = clamp(incoming.searchParams.get('offset') || 0, 0, 10000);
  const result = await readUpstream('institutions', {
    filters: `ACTIVE:1 AND STALP:${code}`,
    fields: INSTITUTION_FIELDS,
    sort_by: 'ASSET', sort_order: 'DESC', limit, offset
  }, context);
  if (result.response) return result.response;
  const banks = rows(result.payload).map(normalizeInstitution);
  return json({ stateCode: code, total: total(result.payload), banks, source: 'FDIC BankFind Suite' });
}

async function cityProfile(code, city, incoming, context) {
  const limit = clamp(incoming.searchParams.get('limit') || 250, 1, 1000);
  const filters = `STALP:${code} AND CITY:${quote(city.toUpperCase())}`;
  const result = await readUpstream('locations', { filters, fields: LOCATION_FIELDS, sort_by: 'NAME', sort_order: 'ASC', limit }, context, 86400);
  if (result.response) return result.response;
  const branches = rows(result.payload).map(normalizeBranch);
  const bankMap = new Map();
  for (const branch of branches) {
    const current = bankMap.get(branch.cert) || { name: branch.bankName, cert: branch.cert, branches: 0 };
    current.branches += 1; bankMap.set(branch.cert, current);
  }
  return json({ city, stateCode: code, totalBranches: total(result.payload), branches, banks: [...bankMap.values()].sort((a, b) => b.branches - a.branches || a.name.localeCompare(b.name)), source: 'FDIC BankFind Suite' });
}

async function failureList(year, incoming, context) {
  const state = stateCode(incoming.searchParams.get('state'));
  const limit = clamp(incoming.searchParams.get('limit') || 100, 1, 500);
  const offset = clamp(incoming.searchParams.get('offset') || 0, 0, 10000);
  const filters = [];
  if (year) filters.push(`FAILYR:${year}`);
  if (state) filters.push(`CITYST:*${state}`);
  const result = await readUpstream('failures', {
    filters: filterJoin(filters), fields: FAILURE_FIELDS,
    sort_by: 'FAILDATE', sort_order: 'DESC', limit, offset
  }, context, 86400);
  if (result.response) return result.response;
  return json({ year: year || null, total: total(result.payload), failures: rows(result.payload).map(normalizeFailure), source: 'FDIC BankFind Suite' });
}

export async function onRequestGet(context) {
  const parts = Array.isArray(context.params.path) ? context.params.path : String(context.params.path || '').split('/').filter(Boolean);
  const incoming = new URL(context.request.url);
  if (parts[0] === 'health') {
    const result = await readUpstream('institutions', { filters: 'ACTIVE:1', fields: 'CERT,NAME', limit: 1 }, context, 300);
    return json({ ok: !result.response, source: 'FDIC BankFind Suite', keyRequired: false, status: result.response?.status || 200 });
  }
  if (parts[0] === 'search') return searchInstitutions(incoming, context);
  if (parts[0] === 'bank' && digits(parts[1])) return bankProfile(parts[1], context);
  if (parts[0] === 'state' && stateCode(parts[1])) return stateProfile(stateCode(parts[1]), incoming, context);
  if (parts[0] === 'city' && stateCode(parts[1]) && parts[2]) return cityProfile(stateCode(parts[1]), decodeURIComponent(parts.slice(2).join('/')), incoming, context);
  if (parts[0] === 'failures' && /^\d{4}$/.test(parts[1] || '')) return failureList(parts[1], incoming, context);
  if (parts[0] === 'failures') return failureList(null, incoming, context);
  return json({ error: 'API route not found.' }, 404);
}
export async function onRequest(context) {
  if (context.request.method !== 'GET') return json({ error: 'Method not allowed.' }, 405, { Allow: 'GET' });
  return onRequestGet(context);
}
