const DEFAULT_BASE = 'https://echodata.epa.gov/echo/echo_rest_services';
const QCOLUMNS = '1,2,3,4,5,6,7,9,30,31,33,34,36,38,40,41,44,45,46,47,54,55,56,57,58,61,62,67,72,73,74,75,78,79,84,85,91,92,93,95,96,101,105,106,107,108,109';

function json(data, status = 200, ttl = 1800) {
  return new Response(JSON.stringify(data), { status, headers: {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': status === 200 ? `public, max-age=120, s-maxage=${ttl}, stale-while-revalidate=86400` : 'no-store',
    'x-content-type-options': 'nosniff',
  }});
}
function text(value, max = 160) { return String(value || '').trim().slice(0, max); }
function number(value) { const n = Number(String(value ?? '').replace(/[$,]/g, '')); return Number.isFinite(n) ? n : null; }
function yes(value) { return ['Y','YES','TRUE','1'].includes(String(value || '').toUpperCase()); }
function pick(obj, ...keys) { for (const key of keys) if (obj?.[key] !== undefined && obj?.[key] !== null && obj?.[key] !== '') return obj[key]; return null; }
function normalizeDate(value) {
  const raw = String(value || '').trim();
  if (!raw) return null;
  if (/^\d{8}$/.test(raw)) return `${raw.slice(0,4)}-${raw.slice(4,6)}-${raw.slice(6,8)}`;
  return raw;
}
function programsFor(row) {
  const programs = [];
  const tests = [
    ['CAA', ['CAAFlag','AIRFlag','CAAInspectionCount','CAACurrComplianceStatus']],
    ['CWA', ['CWAFlag','NPDESFlag','CWAInspectionCount','CWACurrComplianceStatus']],
    ['RCRA', ['RCRAFlag','RCRAInspectionCount','RCRACurrComplianceStatus']],
    ['SDWA', ['SDWAFlag','SDWACurrComplianceStatus','SDWAFormalActionCount']],
    ['TRI', ['TRIFlag','TRIReporter','TRIReporterInPast']]
  ];
  for (const [label, keys] of tests) if (keys.some((key) => row?.[key] && String(row[key]).toUpperCase() !== 'N')) programs.push(label);
  const combined = String(pick(row, 'FacPrograms', 'Programs', 'FacMyrtkUniverse') || '').toUpperCase();
  for (const label of ['CAA','CWA','RCRA','SDWA','TRI']) if (combined.includes(label) && !programs.includes(label)) programs.push(label);
  return programs;
}
function mapFacility(row = {}) {
  return {
    registryId: String(pick(row, 'RegistryID', 'REGISTRY_ID', 'registryId') || ''),
    name: pick(row, 'FacName', 'FAC_NAME', 'FacilityName') || 'Unnamed facility',
    street: pick(row, 'FacStreet', 'FAC_STREET'), city: pick(row, 'FacCity', 'FAC_CITY'), state: pick(row, 'FacState', 'FAC_STATE'),
    zip: pick(row, 'FacZip', 'FAC_ZIP'), county: pick(row, 'FacCounty', 'FAC_COUNTY'), epaRegion: pick(row, 'FacEPARegion', 'FAC_EPA_REGION'),
    latitude: number(pick(row, 'FacLat','FAC_LAT')), longitude: number(pick(row, 'FacLong','FAC_LONG')),
    active: yes(pick(row, 'FacActiveFlag','FAC_ACTIVE_FLAG')), major: yes(pick(row, 'FacMajorFlag','FAC_MAJOR_FLAG')),
    complianceStatus: pick(row, 'FacCurrComplianceStatus','FAC_CURR_COMPLIANCE_STATUS') || 'Unknown',
    seriousViolation: yes(pick(row, 'FacCurrSNCFlg','FAC_CURR_SNC_FLG')) || number(pick(row,'FacProgramsInSNC')) > 0,
    inspections: number(pick(row, 'FacInspectionCount','FAC_INSPECTION_COUNT')),
    lastInspection: normalizeDate(pick(row, 'FacDateLastInspection','FacDateLastInspectio','FAC_DATE_LAST_INSPECTION')),
    informalActions: number(pick(row, 'FacInformalCount','FAC_NOTICE_COUNT')),
    formalActions: number(pick(row, 'FacFormalActionCount','FAC_FORMAL_ACTION_COUNT')),
    lastFormalAction: normalizeDate(pick(row, 'FacDateLastFormalAction','FAC_DATE_LAST_FORMAL_ACTION')),
    penalties: number(pick(row, 'FacTotalPenalties','FAC_TOTAL_PENALTIES')),
    penaltyCount: number(pick(row, 'FacPenaltyCount','FAC_PENALTY_COUNT')),
    lastPenalty: normalizeDate(pick(row, 'FacDateLastPenalty','FAC_DATE_LAST_PENALTY')),
    lastPenaltyAmount: number(pick(row, 'FacLastPenaltyAmt','FAC_LAST_PENALTY_AMT')),
    quartersNoncompliant: number(pick(row, 'FacQtrsInNC','FAC_QTRS_IN_NC')),
    programsInSeriousViolation: number(pick(row, 'FacProgramsInSNC','FAC_PROGRAMS_IN_SNC')),
    programs: programsFor(row), raw: row,
  };
}
function buildUrl(base, method, params) {
  const url = new URL(`${base}.${method}`);
  for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
  return url;
}
async function fetchJson(url, ttl = 1800) {
  const cache = caches.default;
  const request = new Request(url.toString(), { headers: { Accept: 'application/json' } });
  const cached = await cache.match(request); if (cached) return cached.json();
  const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 15000);
  let response;
  try { response = await fetch(url.toString(), { signal: controller.signal, headers: { Accept: 'application/json', 'User-Agent': 'EcoCompliance-Atlas/1.0' } }); }
  finally { clearTimeout(timer); }
  if (!response.ok) throw Object.assign(new Error(`EPA ECHO returned HTTP ${response.status}`), { status: response.status });
  const body = await response.json();
  await cache.put(request, new Response(JSON.stringify(body), { headers: { 'content-type':'application/json', 'cache-control':`public, max-age=${ttl}` } }));
  return body;
}
function getFilters(url) {
  const state = text(url.searchParams.get('state'),2).toUpperCase();
  const compliance = text(url.searchParams.get('compliance'),20);
  const program = text(url.searchParams.get('program'),20);
  return {
    p_st: /^[A-Z]{2}$/.test(state) ? state : '', p_ct: text(url.searchParams.get('city'),80), p_co: text(url.searchParams.get('county'),80),
    p_zip: text(url.searchParams.get('zip'),5), p_ncs: text(url.searchParams.get('naics'),6), p_fn: text(url.searchParams.get('q'),100),
    p_act: url.searchParams.get('active') === 'N' ? 'N' : url.searchParams.get('active') === 'Y' ? 'Y' : '',
    p_maj: url.searchParams.get('major') === 'Y' ? 'Y' : '', p_cs: compliance === 'serious' ? '3' : compliance === 'violation' ? '2' : '',
    ...(program === 'air' ? { p_caa:'Y' } : {}), ...(program === 'water' ? { p_cwa:'Y' } : {}),
    ...(program === 'hazardous-waste' ? { p_rcra:'Y' } : {}), ...(program === 'drinking-water' ? { p_sdwa:'Y' } : {}),
    ...(program === 'toxics' ? { p_tri:'Y' } : {}),
  };
}
async function runFacilityQuery(base, filters, limit, page = 1) {
  const coreColumns = '1,2,3,4,5,6,7,9,30,31,33,34,36,38,40,41,44,45,46,47';
  const programKeys = new Set(['p_caa','p_cwa','p_rcra','p_sdwa','p_tri']);
  const withoutProgram = Object.fromEntries(Object.entries(filters).filter(([key]) => !programKeys.has(key)));
  const attempts = [
    { output:'JSON', queryset:70000, responseset:limit, tablelist:'Y', qcolumns:QCOLUMNS, ...filters },
    { output:'JSON', queryset:70000, responseset:limit, tablelist:'Y', qcolumns:QCOLUMNS, ...withoutProgram },
    { output:'JSON', queryset:70000, responseset:limit, tablelist:'Y', qcolumns:coreColumns, ...withoutProgram },
    { output:'JSON', queryset:70000, responseset:limit, tablelist:'Y', ...withoutProgram },
  ];
  let body; let lastError;
  for (const params of attempts) {
    try { body = await fetchJson(buildUrl(base,'get_facilities',params),900); break; }
    catch (error) { lastError = error; }
  }
  if (!body) throw lastError || new Error('EPA ECHO query failed.');
  let results = body.Results || body.results || body;
  let rows = results.Facilities || results.facilities || [];
  const qid = results.QueryID || results.queryId;
  if ((!Array.isArray(rows) || rows.length === 0) && qid) {
    const qidBody = await fetchJson(buildUrl(base,'get_qid',{ output:'JSON', qid, pageno:page, responseset:limit, qcolumns:QCOLUMNS }),900);
    results = qidBody.Results || qidBody.results || qidBody;
    rows = results.Facilities || results.facilities || [];
  }
  if (!Array.isArray(rows)) rows = rows ? [rows] : [];
  return { results, rows, qid };
}
function summary(results = {}) {
  return {
    total: number(pick(results,'QueryRows','queryRows')) || 0, currentViolations: number(pick(results,'CVRows','cvRows')),
    seriousViolations: number(pick(results,'V3Rows','v3Rows')), formalEnforcement: number(pick(results,'FEARows','feaRows')),
    air: number(pick(results,'CAARows','caaRows')), water: number(pick(results,'CWARows','cwaRows')),
    hazardousWaste: number(pick(results,'RCRRows','RCRARows','rcraRows')), drinkingWater: number(pick(results,'SDWARows','sdwaRows')),
    toxics: number(pick(results,'TRIRows','triRows')),
  };
}
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url); const action = text(url.searchParams.get('action') || 'facilities',30);
  const base = text(env.ECHO_API_BASE || DEFAULT_BASE,240).replace(/\.$/,'');
  try {
    if (action === 'facilities' || action === 'search' || action === 'summary') {
      const limit = Math.min(Math.max(Number(url.searchParams.get('limit') || (action === 'summary' ? 1 : 24)),1),1000);
      const page = Math.min(Math.max(Number(url.searchParams.get('page') || 1),1),100);
      const { results, rows, qid } = await runFacilityQuery(base,getFilters(url),limit,page);
      return json({ preview:false, source:'EPA Enforcement and Compliance History Online (ECHO)', sourceUrl:'https://echo.epa.gov/', queryId:qid, summary:summary(results), items:rows.map(mapFacility) });
    }
    if (action === 'facility') {
      const registryId = text(url.searchParams.get('registryId'),20);
      if (!/^\d{8,20}$/.test(registryId)) return json({ error:'A valid numeric registryId is required.' },400);
      const { rows } = await runFacilityQuery(base,{ p_sfs:registryId },25,1);
      const exact = rows.map(mapFacility).find((item) => item.registryId === registryId) || rows.map(mapFacility)[0];
      if (!exact) return json({ error:'No matching ECHO facility was found.' },404);
      return json({ preview:false, source:'EPA Enforcement and Compliance History Online (ECHO)', sourceUrl:`https://echo.epa.gov/detailed-facility-report?fid=${encodeURIComponent(registryId)}`, item:exact },200,3600);
    }
    return json({ error:'Unknown action.' },404);
  } catch (error) {
    const status = error.name === 'AbortError' ? 504 : (error.status >= 400 && error.status < 600 ? error.status : 502);
    return json({ error: status === 504 ? 'The EPA ECHO request timed out.' : 'EPA ECHO data is temporarily unavailable.', detail:String(error.message || error).slice(0,240) },status);
  }
}
export function onRequestOptions() { return new Response(null,{status:204,headers:{Allow:'GET, OPTIONS'}}); }
function methodNotAllowed() { return json({error:'Method not allowed.'},405); }
export const onRequestPost = methodNotAllowed;
export const onRequestPut = methodNotAllowed;
export const onRequestPatch = methodNotAllowed;
export const onRequestDelete = methodNotAllowed;
