import fs from 'node:fs/promises';
import path from 'node:path';

const API = 'https://www.fema.gov/api/open/v2/DisasterDeclarationsSummaries';
const pages = Math.max(1, Math.min(200, Number(process.env.FEMA_PAGES || 20)));
const pageSize = 1000;
const states = JSON.parse(await fs.readFile(new URL('../src/data/states.json', import.meta.url), 'utf8'));
const stateMap = new Map(states.map((state) => [state.code, state]));
const slugify = (value = '') => String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const records = [];

for (let page = 0; page < pages; page += 1) {
  const url = new URL(API);
  url.searchParams.set('$select', 'disasterNumber,state,declarationTitle,declarationDate,incidentType,declarationType,designatedArea,fipsStateCode,fipsCountyCode');
  url.searchParams.set('$orderby', 'disasterNumber desc');
  url.searchParams.set('$top', String(pageSize));
  url.searchParams.set('$skip', String(page * pageSize));
  url.searchParams.set('$format', 'json');
  console.log(`Fetching page ${page + 1}/${pages}…`);
  const response = await fetch(url, { headers: { Accept: 'application/json', 'User-Agent': 'DisasterHistoryAtlasCatalog/1.0 (+https://disasterhistoryatlas.com)' } });
  if (!response.ok) throw new Error(`OpenFEMA request failed: ${response.status} ${await response.text()}`);
  const payload = await response.json();
  const rows = Array.isArray(payload.DisasterDeclarationsSummaries) ? payload.DisasterDeclarationsSummaries : [];
  records.push(...rows);
  if (rows.length < pageSize) break;
}

const disasterMap = new Map();
const countyMap = new Map();
for (const row of records) {
  const number = Number(row.disasterNumber);
  if (number && !disasterMap.has(number)) {
    disasterMap.set(number, {
      disasterNumber: number,
      state: String(row.state || '').toUpperCase(),
      title: String(row.declarationTitle || 'FEMA disaster declaration').trim(),
      declarationDate: row.declarationDate || null,
      incidentType: row.incidentType || null,
      declarationType: row.declarationType || null,
      slug: slugify(row.declarationTitle || 'fema-disaster')
    });
  }
  const stateCode = String(row.state || '').toUpperCase();
  const area = String(row.designatedArea || '').trim();
  if (!stateMap.has(stateCode) || !area.endsWith(' (County)')) continue;
  const name = area.replace(/ \(County\)$/, '').trim();
  const stateFips = String(row.fipsStateCode || stateMap.get(stateCode).fips || '').padStart(2, '0').slice(-2);
  const countyFips = String(row.fipsCountyCode || '').replace(/\D/g, '').padStart(3, '0').slice(-3);
  if (!name || !countyFips) continue;
  const key = `${stateCode}-${slugify(name)}`;
  countyMap.set(key, {
    stateCode,
    stateName: stateMap.get(stateCode).name,
    name,
    slug: slugify(name),
    countyFips,
    fips: `${stateFips}${countyFips}`,
    apiArea: area
  });
}

const disasters = [...disasterMap.values()].sort((a, b) => b.disasterNumber - a.disasterNumber);
const counties = [...countyMap.values()].sort((a, b) => a.stateCode.localeCompare(b.stateCode) || a.name.localeCompare(b.name));
await fs.writeFile(path.resolve('src/data/generated-disasters.json'), `${JSON.stringify(disasters, null, 2)}\n`);
await fs.writeFile(path.resolve('src/data/generated-counties.json'), `${JSON.stringify(counties, null, 2)}\n`);
console.log(`Wrote ${disasters.length} disaster routes and ${counties.length} county routes.`);
