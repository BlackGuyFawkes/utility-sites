const API_BASE = 'https://www.fema.gov/api/open/v2';
const DECLARATION_DATASET = 'DisasterDeclarationsSummaries';
const ASSISTANCE_DATASET = 'RegistrationIntakeIndividualsHouseholdPrograms';
const CLAIMS_DATASET = 'FimaNfipClaims';
const DECLARATION_FIELDS = [
  'femaDeclarationString','disasterNumber','state','declarationType','declarationDate','fyDeclared',
  'incidentType','declarationTitle','ihProgramDeclared','iaProgramDeclared','paProgramDeclared',
  'hmProgramDeclared','incidentBeginDate','incidentEndDate','disasterCloseoutDate','fipsStateCode',
  'fipsCountyCode','designatedArea','declarationRequestNumber','designatedIncidentTypes','lastRefresh','id'
].join(',');
const ASSISTANCE_FIELDS = [
  'disasterNumber','state','county','city','zipCode','validRegistrations','approvedForFemaAssistance',
  'totalApprovedIhpAmount','repairReplaceAmount','rentalAmount','otherNeedsAmount','totalInspected','totalDamage'
].join(',');
const CLAIM_FIELDS = [
  'state','countyCode','yearOfLoss','dateOfLoss','amountPaidOnBuildingClaim','amountPaidOnContentsClaim',
  'amountPaidOnIncreasedCostOfComplianceClaim','totalBuildingInsuranceCoverage','totalContentsInsuranceCoverage'
].join(',');

const clamp = (value, min, max) => Math.min(max, Math.max(min, Number(value) || min));
const text = (value, max = 240) => String(value ?? '').trim().slice(0, max);
const numeric = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(String(value).replace(/,/g, ''));
  return Number.isFinite(n) ? n : null;
};
const bool = (value) => value === true || value === 1 || value === '1' || String(value).toLowerCase() === 'true';
const safeState = (value) => /^[A-Za-z]{2}$/.test(String(value || '')) ? String(value).toUpperCase() : null;
const safeNumber = (value) => /^\d{1,6}$/.test(String(value || '')) ? Number(value) : null;
const safeYear = (value) => /^\d{4}$/.test(String(value || '')) && Number(value) >= 1953 && Number(value) <= 2100 ? Number(value) : null;
const quote = (value) => `'${String(value).replace(/'/g, "''").replace(/[\r\n]/g, ' ').slice(0, 180)}'`;
const json = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), {
  status,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': status === 200 ? 'public, max-age=0, s-maxage=21600, stale-while-revalidate=86400' : 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    ...extra
  }
});

function getRecords(payload, dataset) {
  if (Array.isArray(payload?.[dataset])) return payload[dataset];
  if (Array.isArray(payload?.data)) return payload.data;
  const firstArray = Object.values(payload || {}).find(Array.isArray);
  return Array.isArray(firstArray) ? firstArray : [];
}
function getTotal(payload, dataset) {
  const metadata = payload?.metadata || payload?.meta || {};
  return numeric(metadata.count) ?? numeric(metadata.total) ?? getRecords(payload, dataset).length;
}
function normalizeDeclaration(row = {}) {
  return {
    femaDeclarationString: text(row.femaDeclarationString, 30) || null,
    disasterNumber: numeric(row.disasterNumber),
    state: text(row.state, 2).toUpperCase() || null,
    declarationType: text(row.declarationType, 4).toUpperCase() || null,
    declarationDate: row.declarationDate || null,
    fyDeclared: numeric(row.fyDeclared),
    incidentType: text(row.incidentType, 100) || null,
    title: text(row.declarationTitle, 220) || 'FEMA disaster declaration',
    ihProgramDeclared: bool(row.ihProgramDeclared),
    iaProgramDeclared: bool(row.iaProgramDeclared),
    paProgramDeclared: bool(row.paProgramDeclared),
    hmProgramDeclared: bool(row.hmProgramDeclared),
    incidentBeginDate: row.incidentBeginDate || null,
    incidentEndDate: row.incidentEndDate || null,
    disasterCloseoutDate: row.disasterCloseoutDate || null,
    fipsStateCode: text(row.fipsStateCode, 4) || null,
    fipsCountyCode: text(row.fipsCountyCode, 5) || null,
    designatedArea: text(row.designatedArea, 220) || null,
    declarationRequestNumber: text(row.declarationRequestNumber, 30) || null,
    designatedIncidentTypes: text(row.designatedIncidentTypes, 180) || null,
    lastRefresh: row.lastRefresh || null,
    id: text(row.id, 100) || null,
    source: 'live'
  };
}
function groupDisasters(rows) {
  const map = new Map();
  for (const row of rows) {
    const item = normalizeDeclaration(row);
    if (!item.disasterNumber) continue;
    const existing = map.get(item.disasterNumber);
    if (!existing) map.set(item.disasterNumber, { ...item, areaCount: item.designatedArea ? 1 : 0 });
    else {
      if (item.designatedArea) existing.areaCount += 1;
      existing.iaProgramDeclared ||= item.iaProgramDeclared;
      existing.ihProgramDeclared ||= item.ihProgramDeclared;
      existing.paProgramDeclared ||= item.paProgramDeclared;
      existing.hmProgramDeclared ||= item.hmProgramDeclared;
    }
  }
  return [...map.values()].sort((a, b) => String(b.declarationDate || '').localeCompare(String(a.declarationDate || '')) || b.disasterNumber - a.disasterNumber);
}
function countBy(items, field) {
  const map = new Map();
  for (const item of items) {
    const value = item[field] || 'Not reported';
    map.set(value, (map.get(value) || 0) + 1);
  }
  return [...map.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
function countStates(items) {
  return countBy(items, 'state').map(({ name, count }) => ({ state: name, count }));
}
function sum(rows, field) { return rows.reduce((total, row) => total + (numeric(row[field]) || 0), 0); }

async function upstream(dataset, params, context, cacheSeconds = 21600) {
  const url = new URL(`${API_BASE}/${dataset}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value) !== '') url.searchParams.set(key, String(value));
  });
  url.searchParams.set('$format', 'json');

  const cache = globalThis.caches?.default;
  const cacheKey = new Request(url.toString(), { method: 'GET' });
  if (cache) {
    const cached = await cache.match(cacheKey);
    if (cached) return cached;
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': 'DisasterHistoryAtlas/1.0 (+https://disasterhistoryatlas.com; hello@disasterhistoryatlas.com)' },
      signal: controller.signal
    });
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 500);
      return json({ error: response.status === 429 ? 'OpenFEMA is receiving too many requests. Please retry later.' : 'The OpenFEMA data request failed.', detail }, response.status);
    }
    const payload = await response.json();
    const output = json(payload, 200, { 'Cache-Control': `public, max-age=0, s-maxage=${cacheSeconds}, stale-while-revalidate=86400` });
    if (cache) await cache.put(cacheKey, output.clone());
    return output;
  } catch (error) {
    return json({ error: error?.name === 'AbortError' ? 'The OpenFEMA request timed out.' : 'The OpenFEMA service is temporarily unavailable.' }, 504);
  } finally { clearTimeout(timeout); }
}
async function read(dataset, params, context, cacheSeconds) {
  const response = await upstream(dataset, params, context, cacheSeconds);
  if (!response.ok) return { response };
  return { payload: await response.json() };
}

async function declarations(filter, context, options = {}) {
  const top = clamp(options.top || 250, 1, 1000);
  const skip = clamp(options.skip || 0, 0, 1000000);
  return read(DECLARATION_DATASET, {
    '$select': DECLARATION_FIELDS,
    '$filter': filter || undefined,
    '$orderby': options.orderby || 'declarationDate desc,disasterNumber desc',
    '$top': top,
    '$skip': skip,
    '$inlinecount': 'allpages'
  }, context, options.cacheSeconds || 21600);
}

async function recent(incoming, context) {
  const limit = clamp(incoming.searchParams.get('limit') || 12, 1, 60);
  const result = await declarations('', context, { top: Math.min(1000, limit * 24), cacheSeconds: 3600 });
  if (result.response) return result.response;
  const rows = getRecords(result.payload, DECLARATION_DATASET);
  return json({ total: getTotal(result.payload, DECLARATION_DATASET), disasters: groupDisasters(rows).slice(0, limit), recordsAnalysed: rows.length, source: 'OpenFEMA' });
}

async function search(incoming, context) {
  const q = text(incoming.searchParams.get('q'), 100);
  const state = safeState(incoming.searchParams.get('state'));
  const type = text(incoming.searchParams.get('type'), 80);
  const limit = clamp(incoming.searchParams.get('limit') || 60, 1, 100);
  const number = safeNumber(q);
  const filters = [];
  if (number) filters.push(`disasterNumber eq ${number}`);
  if (state) filters.push(`state eq ${quote(state)}`);
  if (type) filters.push(`incidentType eq ${quote(type)}`);
  if (q && !number) filters.push(`substringof(${quote(q.toUpperCase())},toupper(declarationTitle)) eq true`);
  let result = await declarations(filters.join(' and '), context, { top: Math.min(1000, limit * 20), cacheSeconds: 3600 });
  if (result.response && q && !number) {
    const fallbackFilters = [];
    if (state) fallbackFilters.push(`state eq ${quote(state)}`);
    if (type) fallbackFilters.push(`incidentType eq ${quote(type)}`);
    result = await declarations(fallbackFilters.join(' and '), context, { top: 1000, cacheSeconds: 3600 });
    if (result.response) return result.response;
  } else if (result.response) return result.response;
  let rows = getRecords(result.payload, DECLARATION_DATASET);
  if (q && !number) {
    const needle = q.toLowerCase();
    rows = rows.filter((row) => `${row.declarationTitle || ''} ${row.designatedArea || ''} ${row.state || ''} ${row.disasterNumber || ''}`.toLowerCase().includes(needle));
  }
  const grouped = groupDisasters(rows).slice(0, limit);
  return json({ total: grouped.length, disasters: grouped, recordsAnalysed: rows.length, source: 'OpenFEMA' });
}

async function disasterProfile(number, context) {
  const result = await declarations(`disasterNumber eq ${number}`, context, { top: 1000, cacheSeconds: 21600 });
  if (result.response) return result.response;
  const raw = getRecords(result.payload, DECLARATION_DATASET);
  if (!raw.length) return json({ error: 'No FEMA declaration was found for that disaster number.' }, 404);
  const areas = raw.map(normalizeDeclaration);
  const disaster = groupDisasters(raw)[0];
  const assistanceResult = await read(ASSISTANCE_DATASET, {
    '$select': ASSISTANCE_FIELDS,
    '$filter': `disasterNumber eq ${number}`,
    '$top': 1000,
    '$inlinecount': 'allpages'
  }, context, 21600);
  let assistance = null; let partial = false;
  if (assistanceResult.response) partial = true;
  else {
    const arows = getRecords(assistanceResult.payload, ASSISTANCE_DATASET);
    const totalRows = getTotal(assistanceResult.payload, ASSISTANCE_DATASET);
    assistance = {
      validRegistrations: sum(arows, 'validRegistrations'),
      approvedForAssistance: sum(arows, 'approvedForFemaAssistance'),
      totalApprovedIhpAmount: sum(arows, 'totalApprovedIhpAmount'),
      repairReplaceAmount: sum(arows, 'repairReplaceAmount'),
      rentalAmount: sum(arows, 'rentalAmount'),
      otherNeedsAmount: sum(arows, 'otherNeedsAmount'),
      rows: arows.length,
      totalRows,
      partial: totalRows > arows.length
    };
  }
  return json({ disaster, areas, assistance, partial, source: 'OpenFEMA' });
}

function summaryResponse(payload, dataset, extra = {}) {
  const raw = getRecords(payload, dataset);
  const disasters = groupDisasters(raw);
  const totalRecords = getTotal(payload, dataset);
  return {
    ...extra,
    totalRecords,
    recordsAnalysed: raw.length,
    totalDisasters: disasters.length,
    disasters,
    hazards: countBy(disasters, 'incidentType'),
    states: countStates(disasters),
    truncated: totalRecords > raw.length,
    source: 'OpenFEMA'
  };
}

async function stateProfile(code, incoming, context) {
  const limit = clamp(incoming.searchParams.get('limit') || 300, 1, 1000);
  const result = await declarations(`state eq ${quote(code)}`, context, { top: limit, cacheSeconds: 21600 });
  if (result.response) return result.response;
  return json(summaryResponse(result.payload, DECLARATION_DATASET, { stateCode: code }));
}

async function countyProfile(code, incoming, context) {
  const area = text(incoming.searchParams.get('area'), 180);
  const fips = /^\d{5}$/.test(String(incoming.searchParams.get('fips') || '')) ? String(incoming.searchParams.get('fips')) : null;
  const limit = clamp(incoming.searchParams.get('limit') || 500, 1, 1000);
  if (!area) return json({ error: 'A designated-area name is required.' }, 400);
  const result = await declarations(`state eq ${quote(code)} and designatedArea eq ${quote(area)}`, context, { top: limit, cacheSeconds: 21600 });
  if (result.response) return result.response;
  const base = summaryResponse(result.payload, DECLARATION_DATASET, { stateCode: code, area });
  let flood = null;
  if (fips) {
    const claimsResult = await read(CLAIMS_DATASET, {
      '$select': CLAIM_FIELDS,
      '$filter': `state eq ${quote(code)} and countyCode eq ${quote(fips)}`,
      '$orderby': 'dateOfLoss desc',
      '$top': 1000,
      '$inlinecount': 'allpages'
    }, context, 86400);
    if (!claimsResult.response) {
      const crows = getRecords(claimsResult.payload, CLAIMS_DATASET);
      const totalClaims = getTotal(claimsResult.payload, CLAIMS_DATASET);
      flood = {
        totalClaims,
        recordsAnalysed: crows.length,
        paidBuilding: sum(crows, 'amountPaidOnBuildingClaim'),
        paidContents: sum(crows, 'amountPaidOnContentsClaim'),
        paidCompliance: sum(crows, 'amountPaidOnIncreasedCostOfComplianceClaim'),
        partial: totalClaims > crows.length
      };
    }
  }
  return json({ ...base, flood, partial: fips && !flood });
}

async function hazardProfile(type, incoming, context) {
  const limit = clamp(incoming.searchParams.get('limit') || 500, 1, 1000);
  const result = await declarations(`incidentType eq ${quote(type)}`, context, { top: limit, cacheSeconds: 21600 });
  if (result.response) return result.response;
  return json(summaryResponse(result.payload, DECLARATION_DATASET, { incidentType: type }));
}

async function yearProfile(year, incoming, context) {
  const limit = clamp(incoming.searchParams.get('limit') || 500, 1, 1000);
  const next = year + 1;
  const filter = `declarationDate ge ${quote(`${year}-01-01T00:00:00.000Z`)} and declarationDate lt ${quote(`${next}-01-01T00:00:00.000Z`)}`;
  const result = await declarations(filter, context, { top: limit, cacheSeconds: 21600 });
  if (result.response) return result.response;
  return json(summaryResponse(result.payload, DECLARATION_DATASET, { year }));
}

export async function onRequestGet(context) {
  const parts = Array.isArray(context.params.path) ? context.params.path : String(context.params.path || '').split('/').filter(Boolean);
  const incoming = new URL(context.request.url);
  if (parts[0] === 'health') {
    const result = await declarations('', context, { top: 1, cacheSeconds: 300 });
    return json({ ok: !result.response, source: 'OpenFEMA', keyRequired: false, status: result.response?.status || 200 });
  }
  if (parts[0] === 'recent') return recent(incoming, context);
  if (parts[0] === 'search') return search(incoming, context);
  if (parts[0] === 'disaster' && safeNumber(parts[1])) return disasterProfile(safeNumber(parts[1]), context);
  if (parts[0] === 'state' && safeState(parts[1])) return stateProfile(safeState(parts[1]), incoming, context);
  if (parts[0] === 'county' && safeState(parts[1])) return countyProfile(safeState(parts[1]), incoming, context);
  if (parts[0] === 'hazard' && parts[1]) return hazardProfile(decodeURIComponent(parts.slice(1).join('/')), incoming, context);
  if (parts[0] === 'year' && safeYear(parts[1])) return yearProfile(safeYear(parts[1]), incoming, context);
  return json({ error: 'API route not found.' }, 404);
}
export async function onRequest(context) {
  if (context.request.method !== 'GET') return json({ error: 'Method not allowed.' }, 405, { Allow: 'GET' });
  return onRequestGet(context);
}
