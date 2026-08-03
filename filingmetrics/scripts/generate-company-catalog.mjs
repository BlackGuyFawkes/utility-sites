import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const userAgent = process.env.SEC_USER_AGENT;
if (!userAgent || !userAgent.includes('@')) {
  console.error('Set SEC_USER_AGENT to an application name and monitored email before running this script.');
  process.exit(1);
}

const limit = Math.max(1, Math.min(Number(process.env.COMPANY_LIMIT || 2500), 10000));
const response = await fetch('https://www.sec.gov/files/company_tickers_exchange.json', {
  headers: {
    'User-Agent': userAgent,
    Accept: 'application/json',
    'Accept-Encoding': 'gzip, deflate',
  },
});
if (!response.ok) throw new Error(`SEC returned ${response.status}`);
const payload = await response.json();
const fieldIndex = Object.fromEntries(payload.fields.map((field, index) => [field, index]));

function slugify(value = '') {
  return value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90);
}

const seen = new Set();
const companies = [];
for (const row of payload.data) {
  const cik = String(row[fieldIndex.cik]).padStart(10, '0');
  const ticker = row[fieldIndex.ticker] || '';
  const name = row[fieldIndex.name] || '';
  const exchange = row[fieldIndex.exchange] || '';
  const key = `${cik}:${ticker}`;
  if (!name || seen.has(key)) continue;
  seen.add(key);
  companies.push({ cik, ticker, name, exchange, slug: slugify(name) });
  if (companies.length >= limit) break;
}

await mkdir(path.resolve('public/data'), { recursive: true });
await mkdir(path.resolve('src/data'), { recursive: true });
const output = `${JSON.stringify(companies, null, 2)}\n`;
await writeFile(path.resolve('public/data/companies.json'), output);
await writeFile(path.resolve('src/data/companies.json'), output);
console.log(`Generated ${companies.length} company records.`);
