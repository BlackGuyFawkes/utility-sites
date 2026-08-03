const apiModule = await import('../functions/api/[[path]].js');

const declarationRows = [
  {
    femaDeclarationString: 'DR-4673-FL', disasterNumber: 4673, state: 'FL', declarationType: 'DR',
    declarationDate: '2022-09-29T00:00:00.000Z', fyDeclared: 2022, incidentType: 'Hurricane',
    declarationTitle: 'HURRICANE IAN', ihProgramDeclared: true, paProgramDeclared: true,
    hmProgramDeclared: true, incidentBeginDate: '2022-09-23T00:00:00.000Z',
    incidentEndDate: '2022-11-04T00:00:00.000Z', fipsStateCode: '12', fipsCountyCode: '086',
    designatedArea: 'Miami-Dade (County)', lastRefresh: '2025-01-01T00:00:00.000Z', id: 'test-1'
  },
  {
    femaDeclarationString: 'DR-4673-FL', disasterNumber: 4673, state: 'FL', declarationType: 'DR',
    declarationDate: '2022-09-29T00:00:00.000Z', fyDeclared: 2022, incidentType: 'Hurricane',
    declarationTitle: 'HURRICANE IAN', ihProgramDeclared: true, paProgramDeclared: true,
    hmProgramDeclared: true, incidentBeginDate: '2022-09-23T00:00:00.000Z',
    incidentEndDate: '2022-11-04T00:00:00.000Z', fipsStateCode: '12', fipsCountyCode: '071',
    designatedArea: 'Lee (County)', lastRefresh: '2025-01-01T00:00:00.000Z', id: 'test-2'
  }
];

const assistanceRows = [{
  disasterNumber: 4673, state: 'FL', county: 'Lee', validRegistrations: 10,
  approvedForFemaAssistance: 5, totalApprovedIhpAmount: 10000,
  repairReplaceAmount: 4000, rentalAmount: 3000, otherNeedsAmount: 3000,
  totalInspected: 7, totalDamage: 15000
}];

const claimRows = [{
  state: 'FL', countyCode: '12086', yearOfLoss: 2022, dateOfLoss: '2022-09-28',
  amountPaidOnBuildingClaim: 1000, amountPaidOnContentsClaim: 500,
  amountPaidOnIncreasedCostOfComplianceClaim: 100
}];

globalThis.fetch = async (url) => {
  const value = String(url);
  let rows;
  let dataset;
  if (value.includes('RegistrationIntake')) {
    rows = assistanceRows;
    dataset = 'RegistrationIntakeIndividualsHouseholdPrograms';
  } else if (value.includes('FimaNfipClaims')) {
    rows = claimRows;
    dataset = 'FimaNfipClaims';
  } else {
    rows = declarationRows;
    dataset = 'DisasterDeclarationsSummaries';
  }
  return new Response(JSON.stringify({ [dataset]: rows, metadata: { count: rows.length } }), {
    status: 200,
    headers: { 'content-type': 'application/json' }
  });
};

async function call(path, query = '') {
  const response = await apiModule.onRequest({
    request: new Request(`https://example.test/api/${path}${query}`, { method: 'GET' }),
    params: { path: path.split('/') }
  });
  const body = await response.json();
  if (!response.ok) throw new Error(`${path} returned ${response.status}: ${JSON.stringify(body)}`);
  return body;
}

const recent = await call('recent', '?limit=1');
if (recent.disasters.length !== 1) throw new Error('Recent declarations were not grouped by disaster number.');

const search = await call('search', '?q=Ian');
if (search.disasters[0]?.disasterNumber !== 4673) throw new Error('Search route did not return the expected declaration.');

const profile = await call('disaster/4673');
if (profile.areas.length !== 2 || profile.assistance.totalApprovedIhpAmount !== 10000) {
  throw new Error('Disaster profile aggregation failed.');
}

await call('state/FL');
const county = await call('county/FL', '?area=Miami-Dade%20(County)&fips=12086');
if (county.flood.paidBuilding !== 1000) throw new Error('NFIP claim aggregation failed.');
await call('hazard/Hurricane');
await call('year/2022');

const notFound = await apiModule.onRequest({
  request: new Request('https://example.test/api/unknown'),
  params: { path: ['unknown'] }
});
if (notFound.status !== 404) throw new Error('Unknown API routes must return 404.');

const invalidMethod = await apiModule.onRequest({
  request: new Request('https://example.test/api/recent', { method: 'POST' }),
  params: { path: ['recent'] }
});
if (invalidMethod.status !== 405) throw new Error('Non-GET API requests must return 405.');

console.log('Mocked Cloudflare API route checks passed.');
