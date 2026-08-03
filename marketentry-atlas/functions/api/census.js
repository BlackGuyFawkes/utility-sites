const ACS_VARIABLES = [
  'NAME',
  'DP05_0001E',
  'DP05_0018E',
  'DP03_0062E',
  'DP03_0088E',
  'DP02_0068PE',
  'DP03_0002PE',
  'DP03_0009PE',
  'DP04_0046PE',
  'DP04_0134E',
];

const CBP_VARIABLES = [
  'NAME',
  'NAICS2017',
  'NAICS2017_LABEL',
  'ESTAB',
  'EMP',
  'PAYANN',
  'ESTAB_F',
  'EMP_F',
  'PAYANN_F',
];

function json(data, status = 200, cacheSeconds = 21600) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': status === 200 ? `public, max-age=300, s-maxage=${cacheSeconds}, stale-while-revalidate=86400` : 'no-store',
      'x-content-type-options': 'nosniff',
    },
  });
}

function cleanNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number <= -600000000) return null;
  return number;
}

function tableToObject(table) {
  if (!Array.isArray(table) || table.length < 2) return null;
  const [headers, row] = table;
  if (!Array.isArray(headers) || !Array.isArray(row)) return null;
  return Object.fromEntries(headers.map((header, index) => [header, row[index]]));
}

function queryUrl(base, params, key, includeKey = true) {
  const url = new URL(base);
  Object.entries(params).forEach(([name, value]) => url.searchParams.set(name, value));
  if (includeKey) url.searchParams.set('key', key);
  return url;
}

async function censusFetch(url, cacheSeconds = 21600) {
  const request = new Request(url.toString(), { headers: { Accept: 'application/json' } });
  const cache = caches.default;
  const cached = await cache.match(request);
  if (cached) return cached.clone();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  let response;
  try {
    response = await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    const detail = (await response.text()).slice(0, 300);
    throw new Error(`Census API returned ${response.status}${detail ? `: ${detail}` : ''}`);
  }

  const stored = new Response(response.body, { status: response.status, statusText: response.statusText, headers: response.headers });
  stored.headers.set('cache-control', `public, max-age=${cacheSeconds}`);
  await cache.put(request, stored.clone());
  return stored;
}

function validateGeo(type, state, geo) {
  if (!['county', 'place'].includes(type)) return 'type must be county or place';
  if (!/^\d{2}$/.test(state || '')) return 'state must be a two-digit FIPS code';
  const expected = type === 'county' ? /^\d{3}$/ : /^\d{5}$/;
  if (!expected.test(geo || '')) return `geo must be a ${type === 'county' ? 'three' : 'five'}-digit FIPS code`;
  return null;
}

async function profile({ type, state, geo, key, acsYear }) {
  const priorYear = String(Number(acsYear) - 5);
  const params = {
    get: ACS_VARIABLES.join(','),
    for: `${type}:${geo}`,
    in: `state:${state}`,
  };
  const currentUrl = queryUrl(`https://api.census.gov/data/${acsYear}/acs/acs5/profile`, params, key);
  const priorUrl = queryUrl(`https://api.census.gov/data/${priorYear}/acs/acs5/profile`, { get: 'NAME,DP05_0001E', for: `${type}:${geo}`, in: `state:${state}` }, key);
  const [currentResponse, priorResponse] = await Promise.all([
    censusFetch(currentUrl),
    censusFetch(priorUrl).catch(() => null),
  ]);
  const current = tableToObject(await currentResponse.json());
  const prior = priorResponse ? tableToObject(await priorResponse.json()) : null;
  if (!current) throw new Error('No ACS profile was returned for this geography.');

  const population = cleanNumber(current.DP05_0001E);
  const priorPopulation = cleanNumber(prior?.DP05_0001E);
  const populationChange = population !== null && priorPopulation > 0 ? ((population - priorPopulation) / priorPopulation) * 100 : null;
  const publicUrl = queryUrl(`https://api.census.gov/data/${acsYear}/acs/acs5/profile`, params, key, false).toString();

  return {
    preview: false,
    source: 'U.S. Census Bureau, American Community Survey 5-Year Data Profiles',
    year: Number(acsYear),
    comparisonYear: Number(priorYear),
    sourceUrl: publicUrl,
    market: { name: current.NAME, state, code: geo, type },
    metrics: {
      population,
      medianAge: cleanNumber(current.DP05_0018E),
      medianHouseholdIncome: cleanNumber(current.DP03_0062E),
      perCapitaIncome: cleanNumber(current.DP03_0088E),
      bachelorsOrHigher: cleanNumber(current.DP02_0068PE),
      laborForceParticipation: cleanNumber(current.DP03_0002PE),
      unemployment: cleanNumber(current.DP03_0009PE),
      homeownership: cleanNumber(current.DP04_0046PE),
      medianGrossRent: cleanNumber(current.DP04_0134E),
      populationChange,
    },
  };
}

async function cbpRecord({ state, geo, naics, key, cbpYear, geography = 'county' }) {
  const params = {
    get: CBP_VARIABLES.join(','),
    for: geography === 'state' ? `state:${state}` : `county:${geo}`,
    NAICS2017: naics,
  };
  if (geography !== 'state') params.in = `state:${state}`;
  const url = queryUrl(`https://api.census.gov/data/${cbpYear}/cbp`, params, key);
  const response = await censusFetch(url);
  const row = tableToObject(await response.json());
  if (!row) return null;
  return {
    name: row.NAME,
    naics: row.NAICS2017 || naics,
    label: row.NAICS2017_LABEL || 'Selected industry',
    establishments: cleanNumber(row.ESTAB),
    employees: cleanNumber(row.EMP),
    annualPayroll: cleanNumber(row.PAYANN) === null ? null : cleanNumber(row.PAYANN) * 1000,
    flags: {
      establishments: row.ESTAB_F || null,
      employees: row.EMP_F || null,
      annualPayroll: row.PAYANN_F || null,
    },
    sourceUrl: queryUrl(`https://api.census.gov/data/${cbpYear}/cbp`, params, key, false).toString(),
  };
}

async function industry({ state, geo, naics, key, cbpYear }) {
  const [county, stateRecord] = await Promise.all([
    cbpRecord({ state, geo, naics, key, cbpYear, geography: 'county' }),
    cbpRecord({ state, geo, naics, key, cbpYear, geography: 'state' }),
  ]);
  if (!county) throw new Error('No County Business Patterns record was returned for this market and industry.');
  return {
    preview: false,
    source: 'U.S. Census Bureau, County Business Patterns',
    year: Number(cbpYear),
    ...county,
    state: stateRecord,
  };
}

async function topIndustries({ state, geo, naicsCodes, key, cbpYear }) {
  const records = await Promise.all(naicsCodes.map(async (naics) => {
    try {
      return await cbpRecord({ state, geo, naics, key, cbpYear, geography: 'county' });
    } catch {
      return null;
    }
  }));
  return {
    preview: false,
    source: 'U.S. Census Bureau, County Business Patterns',
    year: Number(cbpYear),
    items: records.filter(Boolean).sort((a, b) => (b.establishments || 0) - (a.establishments || 0)),
  };
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const action = url.searchParams.get('action') || 'profile';
  const key = env.CENSUS_API_KEY;
  const acsYear = String(env.ACS_YEAR || '2024');
  const cbpYear = String(env.CBP_YEAR || '2023');

  if (!key) {
    return json({
      error: 'CENSUS_API_KEY is not configured. Request a free Census API key and add it as a Cloudflare Pages secret.',
      code: 'CENSUS_KEY_REQUIRED',
    }, 503, 0);
  }

  try {
    if (action === 'profile') {
      const type = url.searchParams.get('type');
      const state = url.searchParams.get('state');
      const geo = url.searchParams.get('geo');
      const validationError = validateGeo(type, state, geo);
      if (validationError) return json({ error: validationError, code: 'INVALID_QUERY' }, 400, 0);
      return json(await profile({ type, state, geo, key, acsYear }));
    }

    if (action === 'industry') {
      const state = url.searchParams.get('state');
      const geo = url.searchParams.get('geo');
      const naics = url.searchParams.get('naics');
      const validationError = validateGeo('county', state, geo);
      if (validationError) return json({ error: validationError, code: 'INVALID_QUERY' }, 400, 0);
      if (!/^\d{2,6}$/.test(naics || '')) return json({ error: 'naics must contain two to six digits', code: 'INVALID_QUERY' }, 400, 0);
      return json(await industry({ state, geo, naics, key, cbpYear }));
    }

    if (action === 'top-industries') {
      const state = url.searchParams.get('state');
      const geo = url.searchParams.get('geo');
      const validationError = validateGeo('county', state, geo);
      if (validationError) return json({ error: validationError, code: 'INVALID_QUERY' }, 400, 0);
      const naicsCodes = (url.searchParams.get('naics') || '').split(',').filter((value) => /^\d{2,6}$/.test(value)).slice(0, 12);
      if (!naicsCodes.length) return json({ error: 'At least one valid NAICS code is required.', code: 'INVALID_QUERY' }, 400, 0);
      return json(await topIndustries({ state, geo, naicsCodes, key, cbpYear }));
    }

    return json({ error: 'Unknown action.', code: 'NOT_FOUND' }, 404, 0);
  } catch (error) {
    const message = error?.name === 'AbortError' ? 'The Census API request timed out.' : (error?.message || 'Census API request failed.');
    return json({ error: message, code: 'UPSTREAM_ERROR' }, 502, 0);
  }
}

export function onRequestOptions() {
  return new Response(null, { status: 204, headers: { Allow: 'GET, OPTIONS' } });
}
