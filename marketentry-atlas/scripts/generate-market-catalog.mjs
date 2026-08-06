import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const key = process.env.CENSUS_API_KEY || '';
if (!key) console.warn('CENSUS_API_KEY is not set. The generator will use the lower anonymous request limit.');
const year = process.env.ACS_YEAR || '2024';
const types = new Set((process.env.CATALOG_TYPES || 'county,place').split(',').map((value) => value.trim()).filter(Boolean));
const maxMarkets = Number(process.env.MAX_MARKETS || 0);
const states = JSON.parse(await readFile(path.resolve('src/data/states.json'), 'utf8'));

function slugify(value = '') {
  return String(value).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90);
}

async function getGeographies(type, state) {
  const url = new URL(`https://api.census.gov/data/${year}/acs/acs5/profile`);
  url.searchParams.set('get', 'NAME');
  url.searchParams.set('for', `${type}:*`);
  url.searchParams.set('in', `state:${state.fips}`);
  if (key) url.searchParams.set('key', key);
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`${type} query for ${state.name} returned ${response.status}: ${(await response.text()).slice(0, 200)}`);
  const table = await response.json();
  const headers = table[0];
  return table.slice(1).map((row) => Object.fromEntries(headers.map((header, index) => [header, row[index]])));
}

const output = [];
for (const state of states) {
  for (const type of ['county', 'place']) {
    if (!types.has(type)) continue;
    const rows = await getGeographies(type, state);
    for (const row of rows) {
      const geoCode = row[type];
      const officialName = row.NAME.split(',')[0].trim();
      let name = officialName.replace(/ city$/i, '').replace(/ town$/i, '').replace(/ village$/i, '');
      if (/Nashville-Davidson/i.test(name)) name = 'Nashville';
      output.push({
        type,
        stateFips: state.fips,
        geoCode,
        name,
        officialName,
        stateAbbr: state.abbr,
        stateName: state.name,
        stateSlug: state.slug,
        slug: slugify(`${name}-${state.abbr}`),
        featured: false,
      });
      if (maxMarkets > 0 && output.length >= maxMarkets) break;
    }
    if (maxMarkets > 0 && output.length >= maxMarkets) break;
  }
  if (maxMarkets > 0 && output.length >= maxMarkets) break;
  console.log(`Collected ${output.length} markets through ${state.name}.`);
}

output.sort((a, b) => a.stateName.localeCompare(b.stateName) || a.name.localeCompare(b.name) || a.type.localeCompare(b.type));
for (const [index, market] of output.entries()) market.featured = index < 12;
const json = `${JSON.stringify(output, null, 2)}\n`;
await writeFile(path.resolve('public/data/markets.json'), json);
await writeFile(path.resolve('src/data/markets.json'), json);
console.log(`Wrote ${output.length} markets. Run npm run build to regenerate the sitemap and static route shells.`);
