const SEC_BASE = 'https://data.sec.gov';
const SEC_ARCHIVES = 'https://www.sec.gov/Archives/edgar/data';
const TICKERS_URL = 'https://www.sec.gov/files/company_tickers_exchange.json';
const MAX_RESULTS = 25;

const METRICS = {
  revenue: ['RevenueFromContractWithCustomerExcludingAssessedTax', 'Revenues', 'SalesRevenueNet'],
  'net-income': ['NetIncomeLoss', 'ProfitLoss'],
  'operating-income': ['OperatingIncomeLoss'],
  assets: ['Assets'],
  liabilities: ['Liabilities'],
  cash: ['CashAndCashEquivalentsAtCarryingValue', 'CashCashEquivalentsRestrictedCashAndRestrictedCashEquivalents'],
  'operating-cash-flow': ['NetCashProvidedByUsedInOperatingActivities'],
  'capital-expenditures': ['PaymentsToAcquirePropertyPlantAndEquipment', 'PaymentsForProceedsFromOtherPropertyPlantAndEquipment'],
  shares: ['EntityCommonStockSharesOutstanding'],
};

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'x-content-type-options': 'nosniff',
      ...headers,
    },
  });
}

function padCik(value = '') {
  return String(value).replace(/\D/g, '').padStart(10, '0');
}

function accessionPath(cik, accessionNumber, primaryDocument) {
  if (!accessionNumber) return null;
  const base = `${SEC_ARCHIVES}/${Number(cik)}/${accessionNumber.replace(/-/g, '')}`;
  return primaryDocument ? `${base}/${primaryDocument}` : `${base}/${accessionNumber}-index.html`;
}

async function fetchWithTimeout(url, userAgent, timeoutMs = 9000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': userAgent,
        'Accept': 'application/json',
        'Accept-Encoding': 'gzip, deflate',
      },
      signal: controller.signal,
    });
    if (!response.ok) {
      const error = new Error(`SEC upstream returned ${response.status}`);
      error.status = response.status;
      throw error;
    }
    return response;
  } finally {
    clearTimeout(timeout);
  }
}

async function cachedJson(request, env, url, ttl) {
  const userAgent = env.SEC_USER_AGENT;
  if (!userAgent || !userAgent.includes('@')) {
    const error = new Error('SEC_USER_AGENT is not configured. Set it to an application name and monitored email address.');
    error.status = 503;
    throw error;
  }

  const cache = caches.default;
  const cacheKey = new Request(`${request.url.split('?')[0]}?upstream=${encodeURIComponent(url)}`, { method: 'GET' });
  const cached = await cache.match(cacheKey);
  if (cached) return cached.json();

  const response = await fetchWithTimeout(url, userAgent);
  const body = await response.json();
  const stored = new Response(JSON.stringify(body), {
    headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${ttl}` },
  });
  await cache.put(cacheKey, stored.clone());
  return body;
}

function tickerRows(payload) {
  if (!payload) return [];
  if (Array.isArray(payload.data) && Array.isArray(payload.fields)) {
    const index = Object.fromEntries(payload.fields.map((field, i) => [field, i]));
    return payload.data.map((row) => ({
      cik: padCik(row[index.cik]),
      name: row[index.name] || '',
      ticker: row[index.ticker] || '',
      exchange: row[index.exchange] || '',
    }));
  }
  return Object.values(payload).map((row) => ({
    cik: padCik(row.cik_str || row.cik),
    name: row.title || row.name || '',
    ticker: row.ticker || '',
    exchange: row.exchange || '',
  }));
}

function normalizeFilings(submissions, formFilter = '') {
  const recent = submissions?.filings?.recent || {};
  const length = Array.isArray(recent.accessionNumber) ? recent.accessionNumber.length : 0;
  const filings = [];
  for (let i = 0; i < length; i += 1) {
    const form = recent.form?.[i] || '';
    if (formFilter && form !== formFilter) continue;
    const accessionNumber = recent.accessionNumber?.[i];
    const primaryDocument = recent.primaryDocument?.[i];
    filings.push({
      accessionNumber,
      form,
      filingDate: recent.filingDate?.[i] || null,
      reportDate: recent.reportDate?.[i] || null,
      primaryDocument,
      description: recent.primaryDocDescription?.[i] || '',
      url: accessionPath(submissions.cik, accessionNumber, primaryDocument),
    });
  }
  return filings.slice(0, 100);
}

function normalizeSeries(companyFacts, conceptNames) {
  const facts = companyFacts?.facts?.['us-gaap'] || {};
  for (const conceptName of conceptNames) {
    const concept = facts[conceptName];
    if (!concept?.units) continue;
    const unitKey = Object.keys(concept.units).find((key) => ['USD', 'shares'].includes(key)) || Object.keys(concept.units)[0];
    const observations = concept.units[unitKey] || [];
    const annual = observations
      .filter((item) => Number.isFinite(Number(item.val)) && item.fy && ['10-K', '10-K/A', '20-F', '20-F/A', '40-F', '40-F/A'].includes(item.form))
      .sort((a, b) => String(a.filed).localeCompare(String(b.filed)));

    const latestByFiscalYear = new Map();
    for (const item of annual) {
      const key = String(item.fy);
      const existing = latestByFiscalYear.get(key);
      if (!existing || String(item.filed) >= String(existing.filed)) latestByFiscalYear.set(key, item);
    }

    const series = [...latestByFiscalYear.values()]
      .sort((a, b) => Number(a.fy) - Number(b.fy))
      .slice(-12)
      .map((item) => ({
        fy: item.fy,
        fp: item.fp || null,
        value: Number(item.val),
        unit: unitKey,
        form: item.form,
        filed: item.filed,
        accessionNumber: item.accn,
        frame: item.frame || null,
        concept: conceptName,
        url: accessionPath(companyFacts.cik, item.accn, null),
      }));

    if (series.length) return series;
  }
  return [];
}

function normalizeCompany(submissions, tickers = []) {
  const primaryTicker = submissions.tickers?.[0] || tickers[0] || '';
  const primaryExchange = submissions.exchanges?.[0] || '';
  return {
    cik: padCik(submissions.cik),
    name: submissions.name,
    ticker: primaryTicker,
    exchange: primaryExchange,
    sic: submissions.sic || null,
    sicDescription: submissions.sicDescription || '',
    fiscalYearEnd: submissions.fiscalYearEnd || null,
    stateOfIncorporation: submissions.stateOfIncorporation || null,
    entityType: submissions.entityType || null,
    category: submissions.category || null,
    website: submissions.website || null,
  };
}

async function handleSearch(request, env, query) {
  if (!query || query.trim().length < 1) return json({ results: [] });
  const payload = await cachedJson(request, env, TICKERS_URL, 86400);
  const needle = query.trim().toLowerCase();
  const rows = tickerRows(payload)
    .filter((row) => `${row.name} ${row.ticker} ${row.cik}`.toLowerCase().includes(needle))
    .sort((a, b) => {
      const aExact = a.ticker.toLowerCase() === needle || a.cik === padCik(needle);
      const bExact = b.ticker.toLowerCase() === needle || b.cik === padCik(needle);
      return Number(bExact) - Number(aExact) || a.name.localeCompare(b.name);
    })
    .slice(0, MAX_RESULTS);
  return json({ results: rows, source: 'SEC company tickers' }, 200, { 'cache-control': 'public, max-age=900' });
}

async function companyPayload(request, env, cik) {
  const rawCik = String(cik || '');
  const digits = rawCik.replace(/\D/g, '');
  const padded = padCik(rawCik);
  if (!digits || digits.length > 10 || !/^\d{10}$/.test(padded)) {
    const error = new Error('A valid numeric CIK is required.');
    error.status = 400;
    throw error;
  }
  const submissions = await cachedJson(request, env, `${SEC_BASE}/submissions/CIK${padded}.json`, 3600);
  let facts = { facts: {}, cik: Number(padded) };
  try {
    facts = await cachedJson(request, env, `${SEC_BASE}/api/xbrl/companyfacts/CIK${padded}.json`, 21600);
  } catch (error) {
    if (![404, 403].includes(error.status)) throw error;
  }
  const metrics = Object.fromEntries(Object.entries(METRICS).map(([key, concepts]) => [key, normalizeSeries(facts, concepts)]));
  return {
    company: normalizeCompany(submissions),
    metrics,
    filings: normalizeFilings(submissions),
    source: 'live',
    updatedAt: new Date().toISOString(),
  };
}

export async function onRequest({ request, env }) {
  if (request.method !== 'GET') return json({ error: 'Method not allowed.' }, 405, { allow: 'GET' });
  const url = new URL(request.url);
  const action = url.searchParams.get('action') || '';
  try {
    if (action === 'search') return handleSearch(request, env, url.searchParams.get('q') || '');
    if (action === 'company') return json(await companyPayload(request, env, url.searchParams.get('cik')),
      200, { 'cache-control': 'public, max-age=300, stale-while-revalidate=3600' });
    if (action === 'filings') {
      const rawCik = url.searchParams.get('cik') || '';
      if (!/^\d{1,10}$/.test(rawCik.replace(/\D/g, ''))) return json({ error: 'A valid numeric CIK is required.' }, 400);
      const cik = padCik(rawCik);
      const submissions = await cachedJson(request, env, `${SEC_BASE}/submissions/CIK${cik}.json`, 3600);
      return json({ filings: normalizeFilings(submissions, url.searchParams.get('form') || ''), source: 'live' }, 200, { 'cache-control': 'public, max-age=300' });
    }
    return json({ error: 'Unknown action.' }, 400);
  } catch (error) {
    const status = error.name === 'AbortError' ? 504 : error.status || 502;
    return json({
      error: status === 503 ? error.message : 'The SEC data service is temporarily unavailable. Please try again later.',
      detail: String(error.message || error),
    }, status, { 'cache-control': 'no-store' });
  }
}
