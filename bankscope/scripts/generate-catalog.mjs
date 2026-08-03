import fs from 'node:fs/promises';
import path from 'node:path';

const API = 'https://api.fdic.gov/banks/institutions';
const pages = Math.max(1, Math.min(300, Number(process.env.FDIC_PAGES || 50)));
const pageSize = 100;
const apiKey = process.env.FDIC_API_KEY || '';
const destination = path.resolve('src/data/generated-banks.json');
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const slugify = (value) => String(value || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const money = (value) => Number.isFinite(Number(value)) ? Number(value) * 1000 : null;
const number = (value) => Number.isFinite(Number(value)) ? Number(value) : null;
const rows = (payload) => Array.isArray(payload?.data) ? payload.data.map((item) => item?.data || item).filter(Boolean) : [];

const banks = [];
for (let page = 0; page < pages; page += 1) {
  const url = new URL(API);
  url.searchParams.set('filters', 'ACTIVE:1');
  url.searchParams.set('fields', 'NAME,CERT,STALP,STNAME,CITY,ZIP,ASSET,DEP,ROA,ROE,OFFICES,DATEUPDT');
  url.searchParams.set('sort_by', 'ASSET');
  url.searchParams.set('sort_order', 'DESC');
  url.searchParams.set('limit', String(pageSize));
  url.searchParams.set('offset', String(page * pageSize));
  url.searchParams.set('format', 'json');
  if (apiKey) url.searchParams.set('api_key', apiKey);
  const response = await fetch(url, { headers: { Accept: 'application/json', 'User-Agent': 'BankScope catalog generator (+https://bankscopeatlas.com)' } });
  if (!response.ok) throw new Error(`FDIC request failed on page ${page + 1}: ${response.status} ${(await response.text()).slice(0, 180)}`);
  const payload = await response.json();
  const batch = rows(payload);
  for (const row of batch) banks.push({
    name: row.NAME,
    slug: slugify(row.NAME),
    cert: String(row.CERT),
    city: row.CITY || null,
    stateCode: row.STALP || null,
    stateName: row.STNAME || null,
    zip: row.ZIP || null,
    assets: money(row.ASSET),
    deposits: money(row.DEP),
    roa: number(row.ROA),
    roe: number(row.ROE),
    offices: number(row.OFFICES),
    updated: row.DATEUPDT || null,
    source: 'FDIC BankFind Suite'
  });
  console.log(`Fetched page ${page + 1}/${pages}: ${batch.length} institutions`);
  if (batch.length < pageSize) break;
  await sleep(140);
}
const unique = [...new Map(banks.filter((bank) => bank.cert && bank.name).map((bank) => [bank.cert, bank])).values()];
await fs.writeFile(destination, `${JSON.stringify(unique, null, 2)}\n`);
console.log(`Wrote ${unique.length} active institutions to ${destination}.`);
