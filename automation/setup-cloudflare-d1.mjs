#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const sites = JSON.parse(await fs.readFile(path.join(here, 'd1', 'sites.json'), 'utf8'));
const schema = await fs.readFile(path.join(here, 'd1', 'schema.sql'), 'utf8');
const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
const token = process.env.CLOUDFLARE_API_TOKEN;

if (!accountId || !token) {
  console.error('Missing CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN.');
  process.exit(1);
}

const base = `https://api.cloudflare.com/client/v4/accounts/${accountId}`;
const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

async function api(url, options = {}) {
  const response = await fetch(`${base}${url}`, { ...options, headers: { ...headers, ...(options.headers || {}) } });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body.success === false) {
    throw new Error(`${options.method || 'GET'} ${url} failed: ${JSON.stringify(body.errors || body)}`);
  }
  return body;
}

async function listDatabases() {
  const all = [];
  let page = 1;
  while (true) {
    const body = await api(`/d1/database?page=${page}&per_page=100`);
    all.push(...(body.result || []));
    const totalPages = Number(body.result_info?.total_pages || 1);
    if (page >= totalPages) break;
    page += 1;
  }
  return all;
}

function replaceDatabaseId(text, databaseName, databaseId) {
  const escaped = databaseName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`(database_name\\s*=\\s*"${escaped}"[\\s\\S]*?database_id\\s*=\\s*")[^"]*(")`, 'm');
  if (!pattern.test(text)) throw new Error(`Could not find ${databaseName} in Wrangler config.`);
  return text.replace(pattern, `$1${databaseId}$2`);
}

let existing = await listDatabases();
const ids = {};
const uniqueDatabases = [...new Set(Object.values(sites).map((site) => site.database))];
const schemaStatements = schema.split(';').map((statement) => statement.trim()).filter(Boolean);

for (const databaseName of uniqueDatabases) {
  let database = existing.find((entry) => entry.name === databaseName);
  if (!database) {
    console.log(`Creating ${databaseName}...`);
    const created = await api('/d1/database', {
      method: 'POST',
      body: JSON.stringify({ name: databaseName, primary_location_hint: 'enam' }),
    });
    database = created.result;
    existing.push(database);
  } else {
    console.log(`Using existing ${databaseName}.`);
  }
  const id = database.uuid;
  if (!id) throw new Error(`No UUID returned for ${databaseName}.`);
  ids[databaseName] = id;
  console.log(`Initializing ${databaseName}...`);
  for (const sql of schemaStatements) {
    await api(`/d1/database/${id}/query`, { method: 'POST', body: JSON.stringify({ sql }) });
  }
}

for (const [siteKey, site] of Object.entries(sites)) {
  const siteConfigPath = path.join(root, siteKey, 'wrangler.toml');
  let siteConfig = await fs.readFile(siteConfigPath, 'utf8');
  siteConfig = replaceDatabaseId(siteConfig, site.database, ids[site.database]);
  await fs.writeFile(siteConfigPath, siteConfig);
}

const publisherConfigPath = path.join(root, 'automation', 'd1-publisher', 'wrangler.toml');
let publisherConfig = await fs.readFile(publisherConfigPath, 'utf8');
for (const [databaseName, databaseId] of Object.entries(ids)) {
  publisherConfig = replaceDatabaseId(publisherConfig, databaseName, databaseId);
}
await fs.writeFile(publisherConfigPath, publisherConfig);
await fs.writeFile(path.join(here, 'd1', 'database-ids.json'), `${JSON.stringify(ids, null, 2)}\n`);
console.log('\nD1 setup complete. Database IDs were written into every Wrangler configuration.');
